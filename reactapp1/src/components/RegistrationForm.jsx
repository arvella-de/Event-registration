import { useEffect, useState } from 'react'
import { api } from '../api'
import { DEPARTMENTS, YEAR_OPTIONS } from '../constants'
import './RegistrationForm.css'

const EMPTY_FORM = {
  eventId: '',
  name: '',
  regNumber: '',
  email: '',
  department: '',
  yearOfStudy: '',
  phone: '',
  status: 'confirmed',
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REG_NUMBER_REGEX = /^[A-Za-z0-9][A-Za-z0-9/_-]{3,19}$/
const PHONE_REGEX = /^\+?[\d\s()-]{7,20}$/

export default function RegistrationForm({
  events,
  initialRegistration,
  initialEventId,
  onSaved,
  onCancel,
  hideHeading = false,
}) {
  const isEdit = Boolean(initialRegistration?._id)

  const [form, setForm] = useState(EMPTY_FORM)
  const [eventsList, setEventsList] = useState(events || [])
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')
  const [loadingEvents, setLoadingEvents] = useState(!events)
  const [saving, setSaving] = useState(false)

  // Keep the dropdown in sync with the event list supplied by the parent
  // (or fetch it when this form is used on its own).
  useEffect(() => {
    if (events && events.length > 0) {
      setEventsList(events)
      setLoadingEvents(false)
      return
    }

    let ignore = false

    async function loadEvents() {
      try {
        setLoadingEvents(true)
        const data = await api.get('/events')
        if (!ignore) setEventsList(data)
      } catch (error) {
        if (!ignore) setMessage(error.message)
      } finally {
        if (!ignore) setLoadingEvents(false)
      }
    }

    loadEvents()
    return () => {
      ignore = true
    }
  }, [events])

  // Prefill the form when editing, or preselect the event passed from the
  // public Events page ("Register" button).
  useEffect(() => {
    if (initialRegistration) {
      setForm({
        eventId: String(initialRegistration.eventId || ''),
        name: initialRegistration.name || '',
        regNumber: initialRegistration.regNumber || '',
        email: initialRegistration.email || '',
        department: initialRegistration.department || '',
        yearOfStudy: String(initialRegistration.yearOfStudy || ''),
        phone: initialRegistration.phone || '',
        status: initialRegistration.status || 'confirmed',
      })
      return
    }

    setForm({ ...EMPTY_FORM, eventId: initialEventId || '' })
  }, [initialRegistration, initialEventId])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.eventId) next.eventId = 'Please select an event.'
    if (!form.name.trim()) next.name = 'Student name is required.'
    else if (form.name.trim().length < 2)
      next.name = 'Student name must be at least 2 characters.'

    if (!form.regNumber.trim()) {
      next.regNumber = 'Registration number is required.'
    } else if (!REG_NUMBER_REGEX.test(form.regNumber.trim())) {
      next.regNumber =
        'Use 4-20 letters, numbers, /, - or _ (e.g. BUS/1234/2024).'
    }

    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!EMAIL_REGEX.test(form.email.trim()))
      next.email = 'Enter a valid email address.'

    if (!form.department) next.department = 'Department is required.'
    if (!form.yearOfStudy) next.yearOfStudy = 'Year of study is required.'

    if (!form.phone.trim()) next.phone = 'Phone number is required.'
    else if (!PHONE_REGEX.test(form.phone.trim()))
      next.phone = 'Enter a valid phone number.'

    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setSuccess('')

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      eventId: form.eventId,
      name: form.name.trim(),
      regNumber: form.regNumber.trim().toUpperCase(),
      email: form.email.trim().toLowerCase(),
      department: form.department,
      yearOfStudy: Number(form.yearOfStudy),
      phone: form.phone.trim(),
      status: form.status,
    }

    setSaving(true)
    try {
      const data = isEdit
        ? await api.put(`/registrations/${initialRegistration._id}`, payload)
        : await api.post('/registrations', payload)

      setSuccess(data.message)
      onSaved?.(data)

      if (!isEdit) {
        // Reset the form but keep the selected event so several students can
        // be registered for the same event quickly.
        setForm({ ...EMPTY_FORM, eventId: form.eventId })

        // Refresh seat counts after a successful registration.
        try {
          const refreshed = await api.get('/events')
          setEventsList(refreshed)
        } catch {
          // Not critical if the refresh fails.
        }
      }
    } catch (error) {
      setErrors(error.data?.errors || {})
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const selectedEvent = eventsList.find(
    (item) => String(item._id) === String(form.eventId)
  )
  const seatsLeft = selectedEvent ? Number(selectedEvent.seatsRemaining) : null
  const isFull = seatsLeft !== null && seatsLeft <= 0

  return (
    <div className="registration-card">
      {!hideHeading && (
        <>
          <h2>{isEdit ? 'Edit registration' : 'New registration'}</h2>
          <p className="registration-description">
            {isEdit
              ? 'Update the details below and save your changes.'
              : 'Complete the form to reserve a seat for a school event.'}
          </p>
        </>
      )}

      <form className="registration-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="regEvent">Event</label>
          <select
            id="regEvent"
            value={form.eventId}
            onChange={(e) => updateField('eventId', e.target.value)}
            disabled={loadingEvents}
            aria-invalid={Boolean(errors.eventId)}
          >
            <option value="">
              {loadingEvents ? 'Loading events...' : 'Select an event'}
            </option>
            {eventsList.map((item) => (
              <option key={item._id} value={item._id}>
                {item.title} ({item.date})
              </option>
            ))}
          </select>
          {errors.eventId && (
            <span className="field-error">{errors.eventId}</span>
          )}
          {selectedEvent && (
            <span className={`seatsInfo ${isFull ? 'isFull' : ''}`}>
              {isFull
                ? 'This event is full.'
                : `${seatsLeft} of ${selectedEvent.capacity} seats left`}{' '}
              ({selectedEvent.registeredCount || 0} registered)
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="regName">Student name</label>
          <input
            id="regName"
            type="text"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g. Amina Yusuf"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="regNumber">Registration number</label>
          <input
            id="regNumber"
            type="text"
            value={form.regNumber}
            onChange={(e) =>
              updateField('regNumber', e.target.value.toUpperCase())
            }
            placeholder="e.g. BUS/1234/2024"
            aria-invalid={Boolean(errors.regNumber)}
          />
          {errors.regNumber && (
            <span className="field-error">{errors.regNumber}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="regEmail">Email</label>
          <input
            id="regEmail"
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="you@school.ac.ke"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="regDepartment">Department</label>
          <select
            id="regDepartment"
            value={form.department}
            onChange={(e) => updateField('department', e.target.value)}
            aria-invalid={Boolean(errors.department)}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
          {errors.department && (
            <span className="field-error">{errors.department}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="regYear">Year of study</label>
          <select
            id="regYear"
            value={form.yearOfStudy}
            onChange={(e) => updateField('yearOfStudy', e.target.value)}
            aria-invalid={Boolean(errors.yearOfStudy)}
          >
            <option value="">Select year</option>
            {YEAR_OPTIONS.map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>
          {errors.yearOfStudy && (
            <span className="field-error">{errors.yearOfStudy}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="regPhone">Phone</label>
          <input
            id="regPhone"
            type="tel"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+254 700 123 456"
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="regStatus">Status</label>
          <select
            id="regStatus"
            value={form.status}
            onChange={(e) => updateField('status', e.target.value)}
          >
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="form-actions">
          <button className="submit-button" type="submit" disabled={saving || loadingEvents}>
            {saving
              ? 'Saving...'
              : isEdit
                ? 'Save changes'
                : 'Submit registration'}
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
      {success && (
        <p className="form-message success" role="status">
          {success}
        </p>
      )}
    </div>
  )
}
