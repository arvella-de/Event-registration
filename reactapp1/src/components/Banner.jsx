import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import './Banner.css'

const features = [
  {
    title: 'Discover events',
    text: 'Browse upcoming academic, sports, technology and cultural events with dates, venues and live seat counts.',
    details: [
      'Live seat counters updated the moment someone registers',
      'Filter by category, date and venue to find your fit',
      'Every card shows date, time and venue at a glance',
    ],
  },
  {
    title: 'Register in seconds',
    text: 'Pick an event, fill in your details and get an instant confirmation while your seat is reserved.',
    details: [
      'One short form — name, class and contact details',
      'Your seat is held the moment you submit',
      'Confirmation reference issued instantly',
    ],
  },
  {
    title: 'Track everything',
    text: 'Search, filter and update registrations from a single dashboard built for students and organisers.',
    details: [
      'Search by event name, student or registration number',
      'Cancel or edit a registration in one click',
      'Organisers see full attendee lists per event',
    ],
  },
  {
    title: 'Never miss out',
    text: 'See almost-full events before they close so you never turn up to a waitlist you did not know existed.',
    details: [
      'Seats-remaining badge on every event card',
      'Capacity limits enforced automatically',
      'Upcoming dates highlighted on the home page',
    ],
  },
  {
    title: 'Built for organisers',
    text: 'Create events, open or close registration and export attendee lists without touching a spreadsheet.',
    details: [
      'Add an event with title, venue, capacity and category',
      'Close registration any time with one toggle',
      'Live stats: registrations, seats left, fill rate',
    ],
  },
  {
    title: 'One simple dashboard',
    text: 'Students and organisers each get a dashboard tailored to what they actually need to do.',
    details: [
      'Students: upcoming events and their registrations',
      'Organisers: events, attendees and overview charts',
      'Works on phone, tablet and desktop',
    ],
  },
]

const steps = [
  {
    title: 'Browse events',
    text: 'Explore everything happening at school, from bootcamps to sports days.',
  },
  {
    title: 'Fill your details',
    text: 'One quick form — your name, class and contact information.',
  },
  {
    title: 'Get confirmed',
    text: 'Instant confirmation with a registration number and your seat held.',
  },
]

const stats = [
  { value: '50+', label: 'Events a year' },
  { value: '1,200+', label: 'Registrations' },
  { value: '4', label: 'Categories' },
  { value: '100%', label: 'Free to join' },
]

export default function Banner() {
  const { isAuthenticated } = useAuth()
  const [openIndex, setOpenIndex] = useState(null)

  const toggle = (index) => {
    setOpenIndex((current) => (current === index ? null : index))
  }

  return (
    <div className="home">
      <section className="banner">
        <div className="bannerText">
          <p className="bannerKicker">School Event Registration System</p>
          <h1>Never miss a school event again</h1>
          <p className="bannerLead">
            Browse upcoming events, reserve your seat and manage every
            registration in one simple place.
          </p>
          <div className="bannerActions">
            <Link to="/services" className="primaryButton">
              Browse events
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="secondaryButton"
            >
              {isAuthenticated ? 'Open dashboard' : 'Login to register'}
            </Link>
          </div>
        </div>
      </section>

      <section className="statsBar" aria-label="Platform statistics">
        <div className="statsInner">
          {stats.map((stat) => (
            <div className="statItem" key={stat.label}>
              <span className="statValue">{stat.value}</span>
              <span className="statLabel">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="howItWorks">
        <h2>How it works</h2>
        <p className="featuresLead">Three steps from browsing to confirmed seat.</p>
        <div className="stepsRow">
          {steps.map((step, index) => (
            <div className="step" key={step.title}>
              <span className="stepNumber">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="homeFeatures">
        <h2>Everything you need to manage event sign-ups</h2>
        <p className="featuresLead">
          A complete event registration experience for the whole school.
        </p>
        <div className="featureGrid">
          {features.map((feature, index) => {
            const isOpen = openIndex === index
            return (
              <article
                className={`featureCard${isOpen ? ' is-open' : ''}`}
                key={feature.title}
              >
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                {isOpen && (
                  <ul className="featureDetails">
                    {feature.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  className="featureToggle"
                  aria-expanded={isOpen}
                  onClick={() => toggle(index)}
                >
                  {isOpen ? 'Show less' : 'Show details'}
                  <span className="toggleArrow" aria-hidden="true">
                    {isOpen ? '▲' : '▼'}
                  </span>
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="ctaBand">
        <div className="ctaInner">
          <h2>Ready to reserve your seat?</h2>
          <p>
            Pick an event you care about and register in under a minute —
            confirmation is instant.
          </p>
          <div className="bannerActions">
            <Link to="/services" className="primaryButton">
              Browse events
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="secondaryButton"
            >
              {isAuthenticated ? 'Open dashboard' : 'Login to register'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
