import data from '../data/data.json'
import RevealTitle from './motion/RevealTitle'

// Grouped the way a production runs: camera → edit → design → AI.
const disciplines = [
  {
    title: 'Direction & camera',
    items: [
      ['Concept & script', 'Ad concepts, scripts and story structure before the camera rolls.'],
      ['Cinematography', 'Camera direction, lighting, framing and footage capture.'],
      ['Documentary & testimonial', 'Real stories for nonprofits — reels, testimonials and campaign films.'],
    ],
  },
  {
    title: 'Edit, colour & sound',
    items: [
      ['Video editing', 'Short-form advertising, TVC edits and narrative pacing.'],
      ['Colour grading', 'Multi-camera colour matching, custom looks and LUTs.'],
      ['Sound design', 'Dialogue, music and effects mixed for screen.'],
    ],
  },
  {
    title: 'Motion & design',
    items: [
      ['Motion graphics', 'Kinetic type, animated marks, titles and overlays.'],
      ['Brand identity', 'Logos, visual systems and guidelines that hold together.'],
      ['Campaign creative', 'Social, print and paid assets built around one idea.'],
    ],
  },
  {
    title: 'AI production',
    items: [
      ['AI ad films', 'UGC-style ads, spokesperson videos and product commercials.'],
      ['Characters & scenes', 'Generated characters, product scenes and environments.'],
      ['AI workflows', 'Midjourney, Firefly, Runway and ElevenLabs inside a real pipeline.'],
    ],
  },
]

function Credentials({ title, items }) {
  return (
    <div>
      <span className="label">{title}</span>
      <ul className="cred-list">
        {items.map((item) => (
          <li className="cred" key={`${item.degree}-${item.institution}`}>
            <div>
              <h4>{item.degree}</h4>
              <p>{item.institution}</p>
            </div>
            <time>{item.year}</time>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Skills() {
  return (
    <section className="section" id="craft">
      <div className="container">
        <div className="section-head">
          <RevealTitle className="section-title display">Start to final cut</RevealTitle>
        </div>

        <div className="disciplines">
          {disciplines.map((d) => (
            <div className="discipline" key={d.title}>
              <h3 className="display">{d.title}</h3>
              <ul className="skill-list">
                {d.items.map(([name, desc]) => (
                  <li key={name}>
                    <h4>{name}</h4>
                    <p>{desc}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="toolbox">
          <span className="label">Software</span>
          <div className="tool-table">
            {data.tools.map((tool) => (
              <div className="tool-row" key={tool.name}>
                <span>{tool.name}</span>
                <span className="label">{tool.level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="credentials">
          <Credentials title="Education" items={data.education} />
          <Credentials title="Certifications" items={data.certifications} />
        </div>
      </div>
    </section>
  )
}
