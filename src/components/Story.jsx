import data from '../data/data.json'
import RevealTitle from './motion/RevealTitle'

export default function Story() {
  const { personal, stats } = data
  const chapters = personal.story

  return (
    <section className="section" id="story">
      <div className="container">
        <div className="section-head">
          <RevealTitle className="section-title display">How I got here</RevealTitle>
        </div>

        <div className="story-body">
          <div className="story-copy">
            {personal.bio.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <ol className="timeline">
            {chapters.map((c, i) => (
              <li className={`chapter ${i === chapters.length - 1 ? 'is-now' : ''}`} key={c.title}>
                <span className="label">{c.years}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>

          <blockquote className="story-quote">{personal.quote}</blockquote>

          <dl className="stats">
            {stats.map((s) => (
              <div className="stat" key={s.label}>
                <dt>
                  {s.label.trim()}
                  {s.context && <small>{s.context}</small>}
                </dt>
                <dd>{s.number.trim()}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
