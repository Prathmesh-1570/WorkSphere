function SummaryCard({ title, value, trend, icon }) {
  return (
    <div className="summary-card">
      <div className="summary-card__header">
        <span>{title}</span>
        <span className="summary-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h3>{value}</h3>
      <p className="summary-card__trend">{trend}</p>
    </div>
  )
}

export default SummaryCard
