import { useState } from 'react'
import './Contact.css'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSent(false)

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in your name, email and message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (form.phone.trim() && !/^\+?[\d\s()-]{7,20}$/.test(form.phone.trim())) {
      setError('Enter a valid phone number.')
      return
    }

    // No backend for messages yet, so this only confirms on screen.
    setSent(true)
    setForm({ name: '', email: '', phone: '', message: '' })
  }

  return (
    <section className="contactPage">
      <header className="contactHeader">
        <h1>Contact Us</h1>
        <p>Have a question about an event or your registration? Send us a message.</p>
      </header>

      <div className="contactLayout">
        <div className="contactInfo">
          <h2>Get in touch</h2>
          <p>Email: events@school.ac.ke</p>
          <p>Phone: +254 700 000 000</p>
          <p>Office hours: Monday to Friday, 8:00 to 17:00</p>
          <p>Location: Student Affairs Office, Main Building</p>
        </div>

        <form className="contactForm" onSubmit={handleSubmit} noValidate>
          <label htmlFor="contactName">Name</label>
          <input
            id="contactName"
            type="text"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
          />

          <label htmlFor="contactEmail">Email</label>
          <input
            id="contactEmail"
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
          />

          <label htmlFor="contactPhone">Phone (optional)</label>
          <input
            id="contactPhone"
            type="tel"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+254 700 123 456"
          />

          <label htmlFor="contactMessage">Message</label>
          <textarea
            id="contactMessage"
            rows="5"
            value={form.message}
            onChange={(e) => updateField('message', e.target.value)}
          />

          <button type="submit" className="contactButton">
            Send message
          </button>

          {error && <p className="contactMessage error">{error}</p>}
          {sent && (
            <p className="contactMessage success">
              Thank you, your message has been received.
            </p>
          )}
        </form>
      </div>
    </section>
  )
}