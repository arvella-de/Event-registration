import './StatCard.css'

// Small summary card used in the dashboard overview grid.
export default function StatCard({ label, value, hint, tone = 'blue' }) {
  return (
    <article className={`statCard tone-${tone}`}>
      <p className="statLabel">{label}</p>
      <p className="statValue">{value}</p>
      {hint && <p className="statHint">{hint}</p>}
    </article>
  )
}
