import './RegistrationTable.css'

// Scrollable table with per-row edit/delete actions.
export default function RegistrationTable({
  registrations,
  onEdit,
  onDelete,
  busyId,
  emptyMessage = 'No registrations match your filters.',
}) {
  if (registrations.length === 0) {
    return <p className="empty-message">{emptyMessage}</p>
  }

  return (
    <div className="table-container">
      <table className="registration-table">
        <caption className="visually-hidden">Registered students</caption>
        <thead>
          <tr>
            <th scope="col">Student</th>
            <th scope="col">Contact</th>
            <th scope="col">Department</th>
            <th scope="col">Event</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration) => (
            <tr key={registration._id}>
              <td>
                <span className="cellStrong">{registration.name}</span>
                <span className="cellMuted">{registration.regNumber}</span>
              </td>
              <td>
                <span className="cellMuted">{registration.email}</span>
                <span className="cellMuted">{registration.phone}</span>
              </td>
              <td>
                <span>{registration.department}</span>
                <span className="cellMuted">
                  Year {registration.yearOfStudy}
                </span>
              </td>
              <td>
                <span>{registration.eventTitle || 'Unknown event'}</span>
                {registration.eventDate && (
                  <span className="cellMuted">{registration.eventDate}</span>
                )}
              </td>
              <td>
                <span
                  className={`statusBadge status-${registration.status}`}
                >
                  {registration.status}
                </span>
              </td>
              <td>
                <div className="rowActions">
                  <button
                    type="button"
                    className="actionButton edit"
                    onClick={() => onEdit(registration)}
                    aria-label={`Edit registration for ${registration.name}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="actionButton delete"
                    onClick={() => onDelete(registration)}
                    disabled={busyId === registration._id}
                    aria-label={`Delete registration for ${registration.name}`}
                  >
                    {busyId === registration._id ? '...' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
