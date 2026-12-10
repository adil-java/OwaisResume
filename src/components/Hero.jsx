import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import data from '../data/data.json'
import Magnetic from './motion/Magnetic'

const featuredFilms = data.projects.filter((p) => p.featured)

const credits = [
  ...featuredFilms.map((f) => ({ name: f.filmTitle, note: `${f.format}, ${f.year}` })),
  { name: 'NOWPDP', note: 'Design & Communication Lead' },
  { name: 'oj.director.ai', note: 'AI ad films' },
  { name: "Patients' Aid Foundation", note: 'Campaigns & video' },
]

export default function Hero() {
  const { personal } = data
  const [first, ...rest] = personal.name.split(' ')

  // As the hero scrolls away the name lifts faster than the page and the
  // portrait sinks behind it: a simple two-plane parallax.
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const nameY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%'])
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const still = useReducedMotion()

  return (
    <section className="hero" id="top" ref={ref}>
      <div className="container">
        <div className="hero-meta label">
          <span className="rec">{personal.badge}</span>
          <span>{personal.location}</span>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-roles label">
              {personal.roles.map((r) => <span key={r}>{r}</span>)}
            </p>

            <m.h1 className="hero-name display" style={still ? undefined : { y: nameY }}>
              <span className="line"><span>{first}</span></span>
              <span className="line"><span>{rest.join(' ')}</span></span>
            </m.h1>

            <p className="hero-intro">{personal.intro}</p>

            <div className="hero-actions">
              <Magnetic>
                <a className="btn btn-solid" href="#films">
                  Watch the films
                  <svg className="arrow-down" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v15M6 13l6 6 6-6" />
                  </svg>
                </a>
              </Magnetic>
              <Magnetic>
                <a className="btn btn-outline" href={personal.cvUrl} download="OwaisJavaid_Resume.pdf">
                  Download CV
                </a>
              </Magnetic>
            </div>
          </div>

          <m.figure className="hero-portrait" style={still ? undefined : { y: portraitY }}>
            <div className="frame">
              <span className="vf top" aria-hidden="true"></span>
              <span className="vf bottom" aria-hidden="true"></span>
              <img src="/profileImg.jpeg" alt={`Portrait of ${personal.name}`} width="853" height="1280" />
            </div>
            <figcaption className="label">
              <span>{personal.name}</span>
              <span>{personal.title}</span>
            </figcaption>
          </m.figure>
        </div>

        <div className="hero-credits">
          <span className="label">Selected credits</span>
          <ul>
            {credits.map((c) => (
              <li key={c.name}>
                {c.name} <span>— {c.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
