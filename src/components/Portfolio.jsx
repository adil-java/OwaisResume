import { useMemo, useState } from 'react'
import data from '../data/data.json'
import RevealTitle from './motion/RevealTitle'

const INITIAL_COUNT = 6

// Featured films live in their own section
const stills = data.projects.filter((p) => !p.featured)

// "Client | Project description" → { name, sub }
function splitTitle(title) {
  const [name, ...rest] = title.split('|').map((s) => s.trim())
  return { name, sub: rest.join(' — ') }
}

export default function Portfolio({ onProjectClick }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const [showAll, setShowAll] = useState(false)

  const counts = useMemo(() => {
    const c = { All: stills.length }
    stills.forEach((p) => { c[p.category] = (c[p.category] || 0) + 1 })
    return c
  }, [])

  const filtered = useMemo(() => {
    const base = stills.filter(
      (p) => activeCategory === 'All' || p.category === activeCategory
    )
    // In "All", lead with still work and keep videos at the end
    return activeCategory === 'All'
      ? [...base.filter((p) => !p.video), ...base.filter((p) => p.video)]
      : base
  }, [activeCategory])

  const visible = showAll || activeCategory !== 'All' ? filtered : filtered.slice(0, INITIAL_COUNT)

  const selectCategory = (category) => {
    setActiveCategory(category)
    setShowAll(false)
  }

  return (
    <section className="section" id="work">
      <div className="container">
        <div className="section-head">
          <RevealTitle className="section-title display">Campaigns & design</RevealTitle>
          <p className="section-intro">
            Identities, campaigns and social content — the design side of the same storytelling.
          </p>
        </div>

        <div>
          <div className="filters" role="tablist" aria-label="Filter projects">
            {data.projectCategories.filter((c) => counts[c]).map((category) => (
              <button
                key={category}
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter ${activeCategory === category ? 'active' : ''}`}
                onClick={() => selectCategory(category)}
              >
                {category}
                <sup>{counts[category]}</sup>
              </button>
            ))}
          </div>
        </div>

        <div className="work-grid">
          {visible.map((project, i) => {
            const { name, sub } = splitTitle(project.title)
            return (
              <button
                className="work-card"
                data-cursor="View"
                key={`${activeCategory}-${project.id}`}
                onClick={() => onProjectClick(project)}
                style={{ animationDelay: `${(i % INITIAL_COUNT) * 50}ms` }}
              >
                <div className="work-media">
                  <img src={project.image} alt="" loading="lazy" />
                  {project.video && (
                    <span className="work-badge">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      Video
                    </span>
                  )}
                </div>
                <div className="work-caption">
                  <div>
                    <span className="work-title">{name}</span>
                    <span className="work-sub">{sub || project.category}</span>
                  </div>
                  <span className="work-year">{project.year}</span>
                </div>
              </button>
            )
          })}
        </div>

        {!showAll && activeCategory === 'All' && filtered.length > INITIAL_COUNT && (
          <div className="work-more">
            <button className="btn btn-outline" onClick={() => setShowAll(true)}>
              Show all {filtered.length} projects
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
