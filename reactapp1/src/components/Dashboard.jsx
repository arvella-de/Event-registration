import { useSearchParams } from 'react-router'
import Overview from './Overview'
import EventsManager from './EventsManager'
import RegistrationsPanel from './RegistrationsPanel'
import RegistrationForm from './RegistrationForm'
import './Dashboard.css'

const TABS = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Summary cards and charts for all school events.',
  },
  {
    id: 'events',
    label: 'Events',
    description: 'Create, edit and remove events on the school calendar.',
  },
  {
    id: 'registrations',
    label: 'Registrations',
    description:
      'Search, filter, edit and delete student registrations.',
  },
  {
    id: 'new-registration',
    label: 'New Registration',
    description: 'Reserve a seat for a student in an upcoming event.',
  },
]

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams()

  // The active tab is stored in the URL so the Events page can deep-link
  // straight into "New Registration" with an event preselected.
  const requested = searchParams.get('tab')
  const activeTab = TABS.some((tab) => tab.id === requested)
    ? requested
    : 'overview'
  const preselectedEvent = searchParams.get('event') || ''
  const active = TABS.find((tab) => tab.id === activeTab)

  function selectTab(id) {
    const next = new URLSearchParams(searchParams)
    if (id === 'overview') next.delete('tab')
    else next.set('tab', id)
    next.delete('event')
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="dashboard">
      <div className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <p className="sidebarTitle">Dashboard</p>
          <nav className="sidebarNav" aria-label="Dashboard sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`sidebarLink ${
                  activeTab === tab.id ? 'active' : ''
                }`}
                onClick={() => selectTab(tab.id)}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <p className="sidebarHint">
            Use these tabs to manage events and student registrations.
          </p>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-header">
            <h1>{active.label}</h1>
            <p>{active.description}</p>
          </header>

          {activeTab === 'overview' && <Overview />}
          {activeTab === 'events' && <EventsManager />}
          {activeTab === 'registrations' && <RegistrationsPanel />}
          {activeTab === 'new-registration' && (
            <RegistrationForm
              initialEventId={preselectedEvent}
              onSaved={() => selectTab('registrations')}
            />
          )}
        </main>
      </div>
    </div>
  )
}
