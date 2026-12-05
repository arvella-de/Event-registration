import { useEffect, useState } from 'react'
import { api } from '../api'
import { EVENT_CATEGORIES } from '../constants'
import './EventForm.css'

const EMPTY_FORM = {
  title: '',
  description: '',
  date: '',
  time: '',
  venue: '',
  capacity: '',
  category: '',
}

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/

export default function EventForm({ initialEvent, onSaved, onCancel }) {
  const isEdit = Boolean(initialEvent?._id)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initialEvent) {
      setForm({
        title: initialEvent.title || '',
        description: initialEvent.description || '',
        date: initialEvent.date || '',
        time: initialEvent.time || '',
        venue: initialEvent.venue || '',
        capacity: String(initialEvent.capacity ?? ''),
        category: initialEvent.category || '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
    setErrors({})
    setMessage('')
  }, [initialEvent])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.title.trim()) next.title = 'Title is required.'
    else if (form.title.trim().length < 3)
      next.title = 'Title must be at least 3 characters.'

    if (!form.description.trim())
      next.description = 'Description is required.'

    if (!form.date) {
      next.date = 'Date is required.'
    } else if (
      !/^\d{4}-\d{2}-\d{2}$/.test(form.date) ||
      Number.isNaN(Date.parse(form.date))
    ) {
      next.date = 'Enter a valid date.'
    }

    if (!form.time) next.time = 'Time is required.'
    else if (!TIME_REGEX.test(form.time))
      next.time = 'Use the HH:MM 24-hour format.'

    if (!form.venue.trim()) next.venue = 'Venue is required.'
    if (!form.category) next.category = 'Category is required.'

    const capacity = Number(form.capacity)
    if (!form.capacity || !Number.isInteger(capacity) || capacity <= 0) {
      next.capacity = 'Capacity must be a whole number greater than 0.'
    }

    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date,
      time: form.time,
      venue: form.venue.trim(),
      capacity: Number(form.capacity),
      category: form.category,
    }

    setSaving(true)
    try {
      const data = isEdit
        ? await api.put(`/events/${initialEvent._id}`, payload)
        : await api.post('/events', payload)

      if (!isEdit) setForm(EMPTY_FORM)
      onSaved?.(data)
    } catch (error) {
      setErrors(error.data?.errors || {})
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="eventFormCard">
      <h2>{isEdit ? 'Edit event' : 'Add a new event'}</h2>
      <p className="eventFormDescription">
        {isEdit
          ? 'Update the event details and save your changes.'
          : 'Publish a new event so students can register.'}
      </p>

      <form className="eventForm" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="eventTitle">Title</label>
          <input
            id="eventTitle"
            type="text"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="e.g. Annual Science Fair"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="eventCategory">Category</label>
          <select
            id="eventCategory"
            value={form.category}
            onChange={(e) => updateField('category', e.target.value)}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Select category</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error">{errors.category}</span>
          )}
        </div>

        <div className="form-group formGroupFull">
          <label htmlFor="eventDescription">Description</label>
          <textarea
            id="eventDescription"
            rows="3"
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="What is this event about?"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && (
            <span className="field-error">{errors.description}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="eventDate">Date</label>
          <input
            id="eventDate"
            type="date"
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && <span className="field-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="eventTime">Time</label>
          <input
            id="eventTime"
            type="time"
            value={form.time}
            onChange={(e) => updateField('time', e.target.value)}
            aria-invalid={Boolean(errors.time)}
          />
          {errors.time && <span className="field-error">{errors.time}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="eventVenue">Venue</label>
          <input
            id="eventVenue"
            type="text"
            value={form.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="e.g. Main Auditorium"
            aria-invalid={Boolean(errors.venue)}
          />
          {errors.venue && <span className="field-error">{errors.venue}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="eventCapacity">Capacity</label>
          <input
            id="eventCapacity"
            type="number"
            min="1"
            value={form.capacity}
            onChange={(e) => updateField('capacity', e.target.value)}
            placeholder="e.g. 100"
            aria-invalid={Boolean(errors.capacity)}
          />
          {errors.capacity && (
            <span className="field-error">{errors.capacity}</span>
          )}
        </div>

        <div className="form-actions formGroupFull">
          <button className="submit-button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
          </button>
          {onCancel && (
            <button type="button" className="cancel-button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && (
        <p className="form-message error" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}
