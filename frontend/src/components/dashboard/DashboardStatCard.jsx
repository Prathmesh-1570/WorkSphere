import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

function DashboardStatCard({ title, value, change, icon: Icon, color = 'primary', trend }) {
  const isPositive = change >= 0

  return (
    <div className={`dash-stat-card dash-stat-card-${color}`}>
      <div className="dash-stat-header">
        <div className="dash-stat-icon-wrapper">
          {Icon && <Icon className="dash-stat-icon" />}
        </div>
        <div className="dash-stat-info">
          <h4 className="dash-stat-title">{title}</h4>
          <p className="dash-stat-value">{value}</p>
        </div>
      </div>
      {change !== undefined && (
        <div className="dash-stat-footer">
          <span className={`dash-stat-change ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
            {Math.abs(change)}%
          </span>
          <span className="dash-stat-label">{trend || 'vs last month'}</span>
        </div>
      )}
    </div>
  )
}

export default DashboardStatCard
