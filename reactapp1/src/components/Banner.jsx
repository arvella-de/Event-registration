import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import './Banner.css'

const features = [
  {
    title: 'Discover events',
    text: 'Browse upcoming academic, sports, technology and cultural events with dates, venues and live seat counts.',
  },
  {
    title: 'Register in seconds',
    text: 'Pick an event, fill in your details and get an instant confirmation while your seat is reserved.',
  },
  {
    title: 'Track everything',
    text: 'Search, filter and update registrations from a single dashboard built for students and organisers.',
  },
]

export default function Banner() {
  const { isAuthenticated } = useAuth()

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

      <section className="homeFeatures">
        <h2>Everything you need to manage event sign-ups</h2>
        <p className="featuresLead">
          A complete event registration experience for the whole school.
        </p>
        <div className="featureGrid">
          {features.map((feature) => (
            <article className="featureCard" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
