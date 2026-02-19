function StatCard({ title, value, trend, accent = 'primary' }) {
  return (
    <article className="card stat-card">
      <p className="card-label">{title}</p>
      <h3>{value}</h3>
      <span className={`trend trend-${accent}`}>{trend}</span>
    </article>
  )
}

export default StatCard
