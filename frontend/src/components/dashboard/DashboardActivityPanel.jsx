import { useApp } from '../../hooks/useApp'
import { FiCalendar, FiDollarSign, FiUserCheck } from 'react-icons/fi'

const activityIcons = {
  shift: FiCalendar,
  payroll: FiDollarSign,
  hr: FiUserCheck,
}

function DashboardActivityPanel({ limit = 8 }) {
  const { activity } = useApp()
  const recentActivities = (activity || []).slice(0, limit)

  return (
    <div className="dash-activity-panel">
      <h3 className="dash-activity-title">Recent Activity</h3>
      <div className="dash-activity-list">
        {recentActivities.map((activity) => {
          const Icon = activityIcons[activity.type] || FiCalendar
          return (
            <div key={activity.id} className="dash-activity-item">
              <div className={`dash-activity-icon dash-activity-${activity.type}`}>
                <Icon />
              </div>
              <div className="dash-activity-content">
                <p className="dash-activity-description">{activity.description}</p>
                <div className="dash-activity-meta">
                  <span className="dash-activity-user">{activity.user}</span>
                  <span className="dash-activity-time">{activity.timestamp}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DashboardActivityPanel
