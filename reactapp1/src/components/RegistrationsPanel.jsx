import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import SearchFilterBar from './SearchFilterBar'
import RegistrationTable from './RegistrationTable'
import RegistrationForm from './RegistrationForm'
import Modal from './Modal'
import './RegistrationsPanel.css'

export default function RegistrationsPanel() {
  const { isAdmin } = useAuth()
  const [registrations, setRegistrations] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('')
  const [department, setDepartment] = useState('')
  const [sort, setSort] = useState('newest')

  const [editing, setEditing] = useState(null)
  const [busyId, setBusyId] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  
  useEffect(() => {
    let ignore = false

    api
      .get('/events')
      .then((data) => {
        if (!ignore) setEvents(data)
      })
      .catch(() => {
        
      })

    return () => {
      ignore = true
    }
  }, [refreshKey])

  
  useEffect(() => {
    let ignore = false

    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        setError('')

        const params = new URLSearchParams()
        if (search.trim()) params.set('search', search.trim())
        if (eventFilter) params.set('event', eventFilter)
        if (department) params.set('department', department)
        if (sort) params.set('sort', sort)

        const query = params.toString()
        const data = await api.get(
          `/registrations${query ? `?${query}` : ''}`
        )
        if (!ignore) setRegistrations(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }, 300)

    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [search, eventFilter, department, sort, refreshKey])

  function handleFilterChange(field, value) {
    if (field === 'search') setSearch(value)
    if (field === 'event') setEventFilter(value)
    if (field === 'department') setDepartment(value)
    if (field === 'sort') setSort(value)
  }

  function clearFilters() {
    setSearch('')
    setEventFilter('')
    setDepartment('')
    setSort('newest')
  }

  async function handleDelete(registration) {
    const confirmed = window.confirm(
      `Delete the registration for ${registration.name}? This cannot be undone.`
    )
    if (!confirmed) return

    setBusyId(registration._id)
    setError('')
    setSuccess('')

    try {
      const data = await api.del(`/registrations/${registration._id}`)
      setSuccess(data.message)
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  function handleSaved(data) {
    setEditing(null)
    setSuccess(data.message)
    setRefreshKey((key) => key + 1)
  }

  return (
    <section className="registrationsPanel">
      <div className="panelHeader">
        <div>
          <h2>{isAdmin ? 'Registrations' : 'My registrations'}</h2>
          <p>
            {loading
              ? 'Loading registrations...'
              : isAdmin
                ? `${registrations.length} registration${
                    registrations.length === 1 ? '' : 's'
                  } shown`
                : `You have ${registrations.length} registration${
                    registrations.length === 1 ? '' : 's'
                  }`}
          </p>
        </div>
      </div>

      <SearchFilterBar
        search={search}
        event={eventFilter}
        department={department}
        sort={sort}
        events={events}
        onChange={handleFilterChange}
        onClear={clearFilters}
      />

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

      {loading ? (
        <p className="page-message">Loading registrations...</p>
      ) : (
        <RegistrationTable
          registrations={registrations}
          onEdit={setEditing}
          onDelete={handleDelete}
          busyId={busyId}
          emptyMessage={
            isAdmin
              ? 'No registrations match your filters.'
              : 'You have no registrations yet. Use New Registration to reserve a seat.'
          }
        />
      )}

      {editing && (
        <Modal title="Edit registration" onClose={() => setEditing(null)}>
          <RegistrationForm
            events={events}
            initialRegistration={editing}
            hideHeading
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  )
}
