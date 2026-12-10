import { useEffect, useState } from 'react'
import data from '../data/data.json'
import Magnetic from './motion/Magnetic'

const links = [
  { id: 'story', label: 'Story' },
  { id: 'films', label: 'Films' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'craft', label: 'Craft' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  return (
    <header className={`nav ${scrolled || menuOpen ? 'is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <a href="#top" className="nav-brand" onClick={close}>
          Owais Javaid<span>.</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {links.slice(0, 5).map((l) => (
            <a key={l.id} href={`#${l.id}`}>{l.label}</a>
          ))}
        </nav>

        <div className="nav-actions">
          <Magnetic><a href="#contact" className="btn btn-solid btn-sm nav-cta">Get in touch</a></Magnetic>
          <button
            className="nav-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} id="mobile-menu" aria-hidden={!menuOpen}>
        <nav aria-label="Mobile">
          {links.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} onClick={close} tabIndex={menuOpen ? 0 : -1}>
              {l.label}
              <small>{String(i + 1).padStart(2, '0')}</small>
            </a>
          ))}
        </nav>
        <a
          className="btn btn-outline"
          href={data.personal.cvUrl}
          download="OwaisJavaid_Resume.pdf"
          onClick={close}
          tabIndex={menuOpen ? 0 : -1}
        >
          Download CV
        </a>
      </div>
    </header>
  )
}
