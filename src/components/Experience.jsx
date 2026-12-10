import { useState } from 'react'
import data from '../data/data.json'
import RevealTitle from './motion/RevealTitle'

// Areas of focus per company, shown under each role
const companyFocus = {
  "NOWPDP": ["Visual communication", "Campaign materials", "Print & digital", "Stakeholder coordination"],
  "oj.director.ai": ["AI video production", "AI UGC ads", "Creative direction", "Post-production"],
  "Patients' Aid Foundation – JPMC": ["Visual campaigns", "Video production", "AI-powered workflows", "Fundraising materials"],
  "Digital Expanders": ["Digital campaigns", "Short-form video", "Multi-platform content", "UK clients"],
  "Kolachi Resource Hub": ["Social media campaigns", "Web banners", "Marketing collateral", "Integrated campaigns"],
  "Lakhani Solution": ["Brand identity", "100+ clients", "Print & digital", "Client consultations"],
  "Digikal Media": ["Social media creatives", "Web graphics", "Campaign development", "Brand strategy"],
  "The Elegance": ["Premium visuals", "Video production", "Product campaigns", "Luxury branding"]
}

// For current roles with a "YYYY-MM" start, compute the duration live
// (inclusive month count, matching LinkedIn) so it never goes stale.
function getDuration(exp) {
  if (!exp.current || !exp.start) return exp.duration
  const [y, m] = exp.start.split('-').map(Number)
  const now = new Date()
  const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) + 1
  if (!Number.isFinite(months) || months < 1) return exp.duration
  const yrs = Math.floor(months / 12)
  const mos = months % 12
  const parts = []
  if (yrs) parts.push(`${yrs} yr${yrs > 1 ? 's' : ''}`)
  if (mos) parts.push(`${mos} mo${mos > 1 ? 's' : ''}`)
  return parts.join(' ')
}

function Role({ exp, index, open, onToggle }) {
  const bodyId = `role-body-${index}`
  const meta = [exp.employmentType, exp.workMode, exp.location].filter(Boolean)
  const focus = companyFocus[exp.company]
  const duration = getDuration(exp)

  return (
    <article className={`role ${open ? 'is-open' : ''}`}>
      <button
        className="role-head"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={bodyId}
      >
        <span className="role-date label">
          <span>{exp.date}</span>
          {exp.current ? (
            <span className="current rec">Now</span>
          ) : null}
          {duration && duration !== exp.date && <span>{duration}</span>}
        </span>

        <span className="role-heading">
          <span className="role-company">{exp.company}</span>
          <span className="role-title">
            {exp.title}
            {meta.length > 0 && <span className="meta">{meta.join(', ')}</span>}
          </span>
        </span>

        <span className="role-toggle" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6 1v10M1 6h10" />
          </svg>
        </span>
      </button>

      <div className="role-body" id={bodyId} role="region">
        <div className="role-body-inner">
          <div className="role-detail">
            {exp.summary && <p className="role-summary">{exp.summary}</p>}
            <ul className="role-points">
              {exp.points.map((point, j) => (
                <li key={j}>{point}</li>
              ))}
            </ul>
            {exp.link && (
              <a
                className="role-link link-underline"
                href={exp.link.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={open ? 0 : -1}
              >
                {exp.link.label}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            )}
            {focus && (
              <p className="role-focus label">
                Focus: <span>{focus.join(', ')}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Experience() {
  const roles = data.experience
  const [openSet, setOpenSet] = useState(
    () => new Set(roles.map((r, i) => (r.current ? i : -1)).filter((i) => i >= 0).concat(roles.some((r) => r.current) ? [] : [0]))
  )

  const toggle = (i) =>
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="section-head">
          <RevealTitle className="section-title display">Credits</RevealTitle>
          <p className="section-intro">
            Agency, nonprofit and independent roles — across film, campaigns and brand.
          </p>
        </div>

        <div className="roles">
          {roles.map((exp, i) => (
            <Role
              key={`${exp.company}-${i}`}
              exp={exp}
              index={i}
              open={openSet.has(i)}
              onToggle={() => toggle(i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
