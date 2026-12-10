import { useEffect, useRef, useState } from 'react'

function Slider({ images, title }) {
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)

  const go = (i) => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="modal-slider">
      <div
        className="modal-slider-track"
        ref={trackRef}
        onScroll={(e) => {
          const t = e.currentTarget
          setIndex(Math.round(t.scrollLeft / t.clientWidth))
        }}
      >
        {images.map((src, i) => (
          <div className="modal-slide" key={src}>
            <img src={src} alt={`${title} — image ${i + 1} of ${images.length}`} loading={i === 0 ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="slider-nav">
          <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous image">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <span>{index + 1} / {images.length}</span>
          <button onClick={() => go(index + 1)} disabled={index === images.length - 1} aria-label="Next image">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      )}
    </div>
  )
}

export default function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (project) closeRef.current?.focus()
  }, [project])

  return (
    <div
      className={`modal-overlay ${project ? 'open' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-hidden={!project}
    >
      {project && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" onClick={onClose} aria-label="Close" ref={closeRef}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="modal-media">
            {project.video ? (
              <video src={project.video} controls playsInline autoPlay muted poster={project.image} />
            ) : project.images?.length ? (
              <Slider key={project.id} images={project.images} title={project.title} />
            ) : (
              <img src={project.image} alt={project.title} />
            )}
          </div>

          <div className="modal-info">
            <span className="label">{project.format || project.category}{project.year ? `, ${project.year}` : ''}</span>
            <h2 id="modal-title" className="display">{project.filmTitle || project.title.split('|')[0].trim()}</h2>
            <p>{project.description}</p>

            <dl className="modal-facts">
              {project.client && (
                <div><dt className="label">Client</dt><dd>{project.client}</dd></div>
              )}
              {project.role && (
                <div><dt className="label">Role</dt><dd>{project.role}</dd></div>
              )}
              {project.year && (
                <div><dt className="label">Year</dt><dd>{project.year}</dd></div>
              )}
              {project.skills?.length > 0 && (
                <div><dt className="label">Scope</dt><dd>{project.skills.join(', ')}</dd></div>
              )}
            </dl>

            {project.behanceUrl && (
              <a className="btn btn-solid" href={project.behanceUrl} target="_blank" rel="noopener noreferrer">
                View case study on Behance
                <svg className="arrow-ne" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
