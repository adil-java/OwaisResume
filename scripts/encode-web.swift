// Re-encode a video for the web with built-in macOS AVFoundation (no ffmpeg needed).
//
//   swift scripts/encode-web.swift <input> <output.mp4> [maxLongEdge=1280] [videoKbps=2200]
//
// H.264 High profile, AAC 96 kbps, fast-start (moov first) so playback can
// begin before the whole file has downloaded. Keeps orientation.

import AVFoundation
import Foundation

let args = CommandLine.arguments
guard args.count >= 3 else {
    FileHandle.standardError.write("usage: encode-web.swift <in> <out.mp4> [maxLongEdge] [kbps]\n".data(using: .utf8)!)
    exit(1)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let maxEdge = args.count > 3 ? Double(args[3]) ?? 1280 : 1280
let kbps = args.count > 4 ? Int(args[4]) ?? 2200 : 2200
try? FileManager.default.removeItem(at: outURL)

let asset = AVURLAsset(url: inURL)
let sem = DispatchSemaphore(value: 0)
var failure: String?

Task {
    do {
        guard let vTrack = try await asset.loadTracks(withMediaType: .video).first else {
            failure = "no video track"; sem.signal(); return
        }
        let aTrack = try await asset.loadTracks(withMediaType: .audio).first
        let natural = try await vTrack.load(.naturalSize)
        let transform = try await vTrack.load(.preferredTransform)
        let fps = try await vTrack.load(.nominalFrameRate)

        // Scale the stored (pre-transform) frame so its long edge ≤ maxEdge; keep even sizes.
        let scale = min(1.0, maxEdge / Double(max(natural.width, natural.height)))
        let w = Int((Double(natural.width) * scale / 2).rounded()) * 2
        let h = Int((Double(natural.height) * scale / 2).rounded()) * 2

        let reader = try AVAssetReader(asset: asset)
        let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
        writer.shouldOptimizeForNetworkUse = true

        let vOut = AVAssetReaderTrackOutput(track: vTrack, outputSettings: [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange
        ])
        reader.add(vOut)
        let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.h264,
            AVVideoWidthKey: w,
            AVVideoHeightKey: h,
            AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
            AVVideoCompressionPropertiesKey: [
                AVVideoAverageBitRateKey: kbps * 1000,
                AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
                AVVideoMaxKeyFrameIntervalKey: Int(max(fps, 24) * 2),
                AVVideoAllowFrameReorderingKey: true,
            ],
        ])
        vIn.transform = transform
        vIn.expectsMediaDataInRealTime = false
        writer.add(vIn)

        var aOut: AVAssetReaderTrackOutput?
        var aIn: AVAssetWriterInput?
        if let aTrack {
            let o = AVAssetReaderTrackOutput(track: aTrack, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
            reader.add(o)
            let i = AVAssetWriterInput(mediaType: .audio, outputSettings: [
                AVFormatIDKey: kAudioFormatMPEG4AAC,
                AVNumberOfChannelsKey: 2,
                AVSampleRateKey: 44100,
                AVEncoderBitRateKey: 96000,
            ])
            i.expectsMediaDataInRealTime = false
            writer.add(i)
            aOut = o; aIn = i
        }

        reader.startReading()
        writer.startWriting()
        writer.startSession(atSourceTime: .zero)

        let group = DispatchGroup()
        func pump(_ input: AVAssetWriterInput, _ output: AVAssetReaderTrackOutput, _ label: String) {
            group.enter()
            input.requestMediaDataWhenReady(on: DispatchQueue(label: label)) {
                while input.isReadyForMoreMediaData {
                    if let buf = output.copyNextSampleBuffer() {
                        input.append(buf)
                    } else {
                        input.markAsFinished()
                        group.leave()
                        return
                    }
                }
            }
        }
        pump(vIn, vOut, "video")
        if let aIn, let aOut { pump(aIn, aOut, "audio") }

        group.notify(queue: .main) {
            if reader.status == .failed { failure = reader.error?.localizedDescription }
            writer.finishWriting {
                if writer.status != .completed { failure = writer.error?.localizedDescription ?? "write failed" }
                sem.signal()
            }
        }
    } catch {
        failure = error.localizedDescription
        sem.signal()
    }
}

// Keep the main run loop alive for the group.notify callback.
while sem.wait(timeout: .now()) == .timedOut {
    RunLoop.main.run(until: Date().addingTimeInterval(0.05))
}

if let failure {
    FileHandle.standardError.write("failed: \(failure)\n".data(using: .utf8)!)
    exit(1)
}
