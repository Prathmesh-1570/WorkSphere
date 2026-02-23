function ChartCard({ title, subtitle, children, actions }) {
  return (
    <div className="dash-chart-card">
      <div className="dash-chart-header">
        <div className="dash-chart-title-area">
          <h3 className="dash-chart-title">{title}</h3>
          {subtitle && <p className="dash-chart-subtitle">{subtitle}</p>}
        </div>
        {actions && (
          <div className="dash-chart-actions">
            {actions}
          </div>
        )}
      </div>
      <div className="dash-chart-body">
        {children}
      </div>
    </div>
  )
}

export default ChartCard
