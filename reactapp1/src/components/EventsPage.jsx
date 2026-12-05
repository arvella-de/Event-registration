import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import './EventsPage.css'

function formatDate(value) {
  if (!value) return 'Date to be announced'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let ignore = false

    async function loadEvents() {
      try {
        const data = await api.get('/events')
        if (!ignore) setEvents(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadEvents()
    return () => {
      ignore = true
    }
  }, [])

  // Send logged-in users straight to the pre-filled form. Logged-out users
  // go to login and are returned to the same form afterwards.
  function handleRegister(event) {
    const target = `/dashboard?tab=new-registration&event=${event._id}`
    if (isAuthenticated) {
      navigate(target)
    } else {
      navigate('/login', { state: { from: target } })
    }
  }

  return (
    <section className="eventsPage">
      <header className="eventsHeader">
        <h1>Upcoming School Events</h1>
        <p>
          Browse what is happening around school and reserve your seat before
          it fills up.
        </p>
      </header>

      {loading && <p className="page-message">Loading events...</p>}
      {error && <p className="page-message error">{error}</p>}

      {!loading && !error && events.length === 0 && (
        <p className="page-message">No events have been published yet.</p>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="eventGrid">
          {events.map((event) => {
            const seats = Number(event.seatsRemaining) || 0
            const isFull = seats <= 0
            return (
              <article className="eventCard" key={event._id}>
                <div className="eventCardTop">
                  <span className="eventCategory">{event.category}</span>
                  <span
                    className={`eventSeats ${isFull ? 'isFull' : ''}`}
                  >
                    {isFull ? 'Event full' : `${seats} seats left`}
                  </span>
                </div>

                <h2>{event.title}</h2>
                <p className="eventDescription">{event.description}</p>

                <ul className="eventMeta">
                  <li><strong>Date:</strong> {formatDate(event.date)}</li>
                  <li><strong>Time:</strong> {event.time}</li>
                  <li><strong>Venue:</strong> {event.venue}</li>
                  <li>
                    <strong>Capacity:</strong> {event.capacity} (
                    {event.registeredCount || 0} registered)
                  </li>
                </ul>

                <button
                  type="button"
                  className="eventRegisterButton"
                  onClick={() => handleRegister(event)}
                  disabled={isFull}
                  aria-label={`Register for ${event.title}`}
                >
                  {isFull ? 'Event full' : 'Register'}
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
