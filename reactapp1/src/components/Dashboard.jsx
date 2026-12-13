import { useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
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

const STUDENT_TAB_DESCRIPTIONS = {
  registrations: 'View and manage your own event registrations.',
  'new-registration': 'Reserve your seat in an upcoming event.',
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isAdmin } = useAuth()

  // Overview (school-wide stats) and Events are admin-only sections.
  const visibleTabs = TABS.filter(
    (tab) => isAdmin || (tab.id !== 'events' && tab.id !== 'overview')
  ).map((tab) =>
    !isAdmin && STUDENT_TAB_DESCRIPTIONS[tab.id]
      ? { ...tab, description: STUDENT_TAB_DESCRIPTIONS[tab.id] }
      : tab
  )

  const requested = searchParams.get('tab')
  const activeTab = visibleTabs.some((tab) => tab.id === requested)
    ? requested
    : visibleTabs[0]?.id
  const preselectedEvent = searchParams.get('event') || ''
  const active = visibleTabs.find((tab) => tab.id === activeTab)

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
            {visibleTabs.map((tab) => (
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
            {isAdmin
              ? 'Use these tabs to manage events and student registrations.'
              : 'Use these tabs to view and manage your registrations.'}
          </p>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-header">
            <h1>{active.label}</h1>
            <p>{active.description}</p>
          </header>

          {activeTab === 'overview' && isAdmin && <Overview />}
          {activeTab === 'events' && isAdmin && <EventsManager />}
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
