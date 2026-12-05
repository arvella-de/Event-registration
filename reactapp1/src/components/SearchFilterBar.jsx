import { DEPARTMENTS } from '../constants'
import './SearchFilterBar.css'

// Live search + event/department filters + date sort for registrations.
export default function SearchFilterBar({
  search,
  event,
  department,
  sort,
  events,
  onChange,
  onClear,
}) {
  const hasFilters =
    Boolean(search) || Boolean(event) || Boolean(department) || sort !== 'newest'

  return (
    <div className="filterBar">
      <div className="filterField filterSearch">
        <label htmlFor="searchFilter">Search</label>
        <input
          id="searchFilter"
          type="search"
          value={search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder="Search by name or registration number"
        />
      </div>

      <div className="filterField">
        <label htmlFor="eventFilter">Event</label>
        <select
          id="eventFilter"
          value={event}
          onChange={(e) => onChange('event', e.target.value)}
        >
          <option value="">All events</option>
          {events.map((item) => (
            <option key={item._id} value={item._id}>
              {item.title}
            </option>
          ))}
        </select>
      </div>

      <div className="filterField">
        <label htmlFor="departmentFilter">Department</label>
        <select
          id="departmentFilter"
          value={department}
          onChange={(e) => onChange('department', e.target.value)}
        >
          <option value="">All departments</option>
          {DEPARTMENTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="filterField">
        <label htmlFor="sortFilter">Sort by date</label>
        <select
          id="sortFilter"
          value={sort}
          onChange={(e) => onChange('sort', e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name (A-Z)</option>
          <option value="eventDate">Event date</option>
        </select>
      </div>

      {hasFilters && (
        <button type="button" className="clearFilters" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  )
}
