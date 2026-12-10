import { useEffect, useRef, useState } from 'react'
import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import data from '../data/data.json'

// Performance rules for this rail:
//  • only the small JPEG posters load with the page (lazy, below the fold)
//  • videos use preload="none" — nothing downloads until a card is
//    hovered (desktop) or tapped (touch)
//  • only one ad plays at a time; leaving a card pauses it

const ads = data.aiAds || []
const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

function AdCard({ ad, index, activeIndex, setActiveIndex }) {
  const videoRef = useRef(null)
  const [ownState, setState] = useState('idle') // idle | preview | playing
  const isActive = activeIndex === index
  // A card that isn't the active one is always shown as idle
  const state = isActive ? ownState : 'idle'

  // 3D tilt toward the pointer, with a soft light that follows it
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 220, damping: 20, mass: 0.5 }
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), spring)
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), spring)
  const glare = useTransform(
    [px, py],
    ([x, y]) => `radial-gradient(60% 45% at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.18), transparent 70%)`
  )

  const reduce = useReducedMotion()
  const tilt = (e) => {
    if (!canHover || reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const untilt = () => {
    px.set(0.5)
    py.set(0.5)
  }

  // Another card took over → stop this one's video
  useEffect(() => {
    if (!isActive) videoRef.current?.pause()
  }, [isActive])

  const preview = () => {
    if (!canHover || state === 'playing') return
    const v = videoRef.current
    v.muted = true
    setActiveIndex(index)
    v.play().then(() => setState('preview')).catch(() => {})
  }

  const endPreview = () => {
    if (state !== 'preview') return
    videoRef.current.pause()
    setState('idle')
  }

  // Click/tap: play with sound, or pause if already playing
  const toggle = () => {
    const v = videoRef.current
    if (state === 'playing') {
      v.pause()
      setState('idle')
      return
    }
    setActiveIndex(index)
    v.muted = false
    v.play().then(() => setState('playing')).catch(() => {
      v.muted = true
      v.play().then(() => setState('playing')).catch(() => {})
    })
  }

  return (
    <figure className={`ad ad-${ad.orientation || 'vertical'} is-${state}`}>
      <m.button
        className="ad-media"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        data-cursor={state === 'playing' ? 'Pause' : state === 'preview' ? 'Sound' : 'Play'}
        onClick={toggle}
        onMouseEnter={preview}
        onMouseLeave={() => {
          endPreview()
          untilt()
        }}
        onPointerMove={tilt}
        aria-label={`${state === 'playing' ? 'Pause' : 'Play'} ${ad.title}`}
      >
        <img src={ad.poster} alt="" loading="lazy" decoding="async" />
        <video
          ref={videoRef}
          src={ad.video}
          poster={ad.poster}
          preload="none"
          playsInline
          loop
          muted
          onEnded={() => setState('idle')}
        />
        <span className="ad-play" aria-hidden="true">
          {state === 'playing' ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
          )}
        </span>
        {canHover && <m.span className="ad-glare" style={{ background: glare }} aria-hidden="true" />}
        {state === 'preview' ? (
          <span className="ad-hint">Click for sound</span>
        ) : (
          ad.length && state === 'idle' && <span className="ad-hint ad-time">{ad.length}</span>
        )}
      </m.button>
      <figcaption>
        <span className="ad-title">{ad.title}</span>
        {ad.type && <span className="label">{ad.type}</span>}
      </figcaption>
    </figure>
  )
}

export default function AiAds() {
  const [activeIndex, setActiveIndex] = useState(-1)
  const aiRole = data.experience.find((e) => e.company === 'oj.director.ai')
  const instagram = aiRole?.link?.url

  if (ads.length === 0) return null

  return (
    <div className="ai-ads">
      <div className="ai-ads-head">
        <div>
          <span className="label">Independent work as oj.director.ai</span>
          <h3 className="display">AI-directed ads</h3>
          {aiRole?.summary && <p>{aiRole.summary}</p>}
        </div>
        {instagram && (
          <a className="btn btn-outline btn-sm" href={instagram} target="_blank" rel="noopener noreferrer">
            More on Instagram
            <svg className="arrow-ne" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        )}
      </div>

      <div className="ad-rail" role="list">
        {ads.map((ad, i) => (
          <div role="listitem" key={ad.video}>
            <AdCard ad={ad} index={i} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />
          </div>
        ))}
      </div>
    </div>
  )
}
