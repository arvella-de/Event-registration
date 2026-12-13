import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import EventForm from './EventForm'
import './EventsManager.css'

export default function EventsManager() {
  const { isAdmin } = useAuth()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState(null)
  const [busyId, setBusyId] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadEvents() {
      try {
        setLoading(true)
        setError('')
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
  }, [refreshKey])

  function handleSaved(data) {
    setSuccess(data.message)
    setEditing(null)
    setRefreshKey((key) => key + 1)
  }

  function startEdit(event) {
    setEditing(event)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(event) {
    const confirmed = window.confirm(
      `Delete "${event.title}"? All its registrations will also be removed.`
    )
    if (!confirmed) return

    setBusyId(event._id)
    setError('')
    setSuccess('')

    try {
      const data = await api.del(`/events/${event._id}`)
      setSuccess(
        `${data.message} ${data.deletedRegistrations} related registration(s) removed.`
      )
      if (editing && editing._id === event._id) setEditing(null)
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="eventsManager">
      {isAdmin && (
        <EventForm
          initialEvent={editing}
          onSaved={handleSaved}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      )}

      {success && (
        <p className="page-message success" role="status">
          {success}
        </p>
      )}
      {error && (
        <p className="page-message error" role="alert">
          {error}
        </p>
      )}

      <div className="eventsListHeader">
        <h2>Published events</h2>
        {isAdmin && <p>Edit or delete an event below.</p>}
      </div>

      {loading ? (
        <p className="page-message">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="page-message">
          {isAdmin
            ? 'No events yet. Create the first one above.'
            : 'No events published yet.'}
        </p>
      ) : (
        <div className="eventAdminGrid">
          {events.map((event) => {
            const seats = Number(event.seatsRemaining)
            const isFull = seats <= 0
            return (
              <article className="eventAdminCard" key={event._id}>
                <div className="eventAdminTop">
                  <span className="eventAdminCategory">{event.category}</span>
                  <span
                    className={`eventAdminSeats ${isFull ? 'isFull' : ''}`}
                  >
                    {isFull ? 'Full' : `${seats} seats left`}
                  </span>
                </div>

                <h3>{event.title}</h3>
                <p className="eventAdminDesc">{event.description}</p>

                <dl className="eventAdminMeta">
                  <div>
                    <dt>Date</dt>
                    <dd>{event.date} at {event.time}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd>{event.venue}</dd>
                  </div>
                  <div>
                    <dt>Capacity</dt>
                    <dd>
                      {event.registeredCount || 0} / {event.capacity} registered
                    </dd>
                  </div>
                </dl>

                {isAdmin && (
                  <div className="eventAdminActions">
                    <button
                      type="button"
                      className="actionButton edit"
                      onClick={() => startEdit(event)}
                      aria-label={`Edit event ${event.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="actionButton delete"
                      onClick={() => handleDelete(event)}
                      disabled={busyId === event._id}
                      aria-label={`Delete event ${event.title}`}
                    >
                      {busyId === event._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
