import data from '../data/data.json'

export default function Footer() {
  const { personal } = data
  const year = new Date().getFullYear()

  return (
    <footer className="footer label">
      <div className="container footer-inner">
        <span>© {year} {personal.name}. {personal.location}.</span>
        <nav className="footer-links" aria-label="Elsewhere">
          <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://www.instagram.com/oj.director.ai/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.behance.net/owaisjavaid" target="_blank" rel="noopener noreferrer">Behance</a>
          <a href={`mailto:${personal.email}`}>Email</a>
          <a href="#top">Top ↑</a>
        </nav>
      </div>
    </footer>
  )
}
