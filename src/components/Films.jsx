import { useRef, useState } from 'react'
import data from '../data/data.json'
import AiAds from './AiAds'
import RevealTitle from './motion/RevealTitle'

const films = data.projects.filter((p) => p.featured)
const aiRole = data.experience.find((e) => e.company === 'oj.director.ai')
const hasAds = (data.aiAds || []).length > 0

// Hover previews only where there is a real pointer, so phones never
// download the full video files just by scrolling past.
const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

function FilmCard({ film, lead, onOpen }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const start = () => {
    if (!canHover || !videoRef.current) return
    videoRef.current.play().then(() => setPlaying(true)).catch(() => {})
  }

  const stop = () => {
    if (!videoRef.current) return
    videoRef.current.pause()
    setPlaying(false)
  }

  return (
    <button
      className={`film ${lead ? 'is-lead' : ''} ${playing ? 'is-playing' : ''}`}
      data-cursor="Play"
      onClick={() => onOpen(film)}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
      aria-label={`Play ${film.filmTitle} — ${film.format}, ${film.year}`}
    >
      <div className="film-media">
        <img src={film.image} alt="" loading={lead ? 'eager' : 'lazy'} />
        {canHover && (
          <video ref={videoRef} src={film.video} muted loop playsInline preload="none" aria-hidden="true" />
        )}
        <span className="film-play" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
        </span>
      </div>
      <div className="film-info">
        <span className="label">{film.format}, {film.year}</span>
        <h3 className="film-title display">{film.filmTitle}</h3>
        <p className="film-role">{film.role}</p>
      </div>
    </button>
  )
}

export default function Films({ onProjectClick }) {
  const [lead, ...others] = films

  return (
    <section className="section" id="films">
      <div className="container">
        <div className="section-head">
          <RevealTitle className="section-title display">Selected films</RevealTitle>
          <p className="section-intro">
            Narrative, commercial and AI-driven work — from script and camera through edit, colour and sound.
          </p>
        </div>

        <div className="films">
          {lead && <FilmCard film={lead} lead onOpen={onProjectClick} />}
          {others.map((f) => <FilmCard key={f.id} film={f} lead={hasAds} onOpen={onProjectClick} />)}

          {aiRole?.link && !hasAds && (
            <a className="film film-ai" href={aiRole.link.url} target="_blank" rel="noopener noreferrer">
              <div>
                <span className="label">AI ad films since {aiRole.date.split(' ')[1]}</span>
                <h3 className="display">oj.director.ai</h3>
                <p>{aiRole.summary}</p>
              </div>
              <span className="handle">
                See the work on Instagram
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
          )}
        </div>

        <AiAds />
      </div>
    </section>
  )
}
