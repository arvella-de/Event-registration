import './BarChart.css'

// Lightweight CSS bar chart. No charting dependency is needed for this project.
export default function BarChart({ title, data, valueSuffix = '' }) {
  const max = data.reduce((highest, item) => Math.max(highest, item.value), 0)

  return (
    <article className="barChart">
      <h3>{title}</h3>

      {data.length === 0 ? (
        <p className="barChartEmpty">No data yet.</p>
      ) : (
        <ul className="barList">
          {data.map((item) => (
            <li className="barRow" key={item.label}>
              <span className="barLabel" title={item.label}>
                {item.label}
              </span>
              <span className="barTrack" aria-hidden="true">
                <span
                  className="barFill"
                  style={{ width: `${max ? (item.value / max) * 100 : 0}%` }}
                />
              </span>
              <span className="barValue">
                {item.value}
                {valueSuffix}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
