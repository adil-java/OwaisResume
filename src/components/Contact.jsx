import { useState } from 'react'
import data from '../data/data.json'
import RevealTitle from './motion/RevealTitle'
import Magnetic from './motion/Magnetic'

export default function Contact() {
  const { personal } = data
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const { name, email, subject, message } = form
    const body = `Hi ${personal.firstName},\n\nMy name is ${name}.\n\n${message}\n\nBest regards,\n${name}\n${email}`
    window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(subject || 'Portfolio inquiry')}&body=${encodeURIComponent(body)}`
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <section className="section" id="contact">
      <div className="container">
        <RevealTitle className="contact-title display" lines={["Let's make", 'something.']} />

        <div className="contact-grid">
          <div className="contact-info">
            <p className="contact-cta">{personal.contactCTA}</p>
            <Magnetic strength={0.15}>
              <a className="contact-email link-underline" href={`mailto:${personal.email}`}>
                {personal.email}
              </a>
            </Magnetic>

            <ul className="contact-list">
              <li>
                <span className="label">Phone</span>
                <a href={`tel:${personal.phone}`}>{personal.phoneFormatted}</a>
              </li>
              <li>
                <span className="label">LinkedIn</span>
                <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">
                  {personal.linkedinDisplay}
                </a>
              </li>
              <li>
                <span className="label">Instagram</span>
                <a href="https://www.instagram.com/oj.director.ai/" target="_blank" rel="noopener noreferrer">@oj.director.ai</a>
              </li>
              <li>
                <span className="label">Location</span>
                <span>{personal.location}</span>
              </li>
            </ul>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="label" htmlFor="contact-name">Name</label>
              <input id="contact-name" type="text" autoComplete="name" placeholder="Your name" value={form.name} onChange={update('name')} required />
            </div>
            <div className="field">
              <label className="label" htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={update('email')} required />
            </div>
            <div className="field full">
              <label className="label" htmlFor="contact-subject">Subject</label>
              <input id="contact-subject" type="text" placeholder="Ad film, campaign, role…" value={form.subject} onChange={update('subject')} />
            </div>
            <div className="field full">
              <label className="label" htmlFor="contact-message">Message</label>
              <textarea id="contact-message" rows="5" placeholder="A few lines about the project, timeline and budget." value={form.message} onChange={update('message')} required />
            </div>
            <div className="form-foot">
              <p className="label" aria-live="polite">
                {sent ? 'Opening your email app…' : 'Sends via your email app.'}
              </p>
              <button type="submit" className="btn btn-solid">
                Send message
                <svg className="arrow-ne" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
