import { useEffect, useState } from 'react'
import { api } from '../api'
import StatCard from './StatCard'
import BarChart from './BarChart'
import './Overview.css'

export default function Overview() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadStats() {
      try {
        setLoading(true)
        setError('')
        const data = await api.get('/stats')
        if (!ignore) setStats(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadStats()
    return () => {
      ignore = true
    }
  }, [reloadKey])

  if (loading) return <p className="page-message">Loading summary...</p>

  if (error) {
    return (
      <div>
        <p className="page-message error">{error}</p>
        <button
          type="button"
          className="overviewRefresh"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Retry
        </button>
      </div>
    )
  }

  if (!stats) return null

  const perEvent = stats.registrationsPerEvent.map((row) => ({
    label: row.title,
    value: row.count,
  }))
  const perDepartment = stats.registrationsPerDepartment.map((row) => ({
    label: row.department,
    value: row.count,
  }))
  const popular = stats.mostPopularEvent

  return (
    <section className="overview">
      <div className="statGrid">
        <StatCard
          label="Total events"
          value={stats.totalEvents}
          hint="Published on the school calendar"
        />
        <StatCard
          label="Total registrations"
          value={stats.totalRegistrations}
          hint={`${stats.confirmedRegistrations} confirmed`}
          tone="navy"
        />
        <StatCard
          label="Seats left"
          value={stats.totalSeatsRemaining}
          hint={`of ${stats.totalCapacity} total seats`}
          tone="green"
        />
        <StatCard
          label="Most popular event"
          value={popular ? popular.title : 'No data yet'}
          hint={
            popular
              ? `${popular.count} confirmed registrations`
              : 'Register a student to see trends'
          }
          tone="amber"
        />
      </div>

      <div className="chartGrid">
        <BarChart title="Registrations per event" data={perEvent} />
        <BarChart title="Registrations by department" data={perDepartment} />
      </div>

      <p className="overviewNote">
        Showing {stats.confirmedRegistrations} confirmed seats across{' '}
        {stats.registrationsPerEvent.length} events.
      </p>

      <button
        type="button"
        className="overviewRefresh"
        onClick={() => setReloadKey((key) => key + 1)}
      >
        Refresh summary
      </button>
    </section>
  )
}
