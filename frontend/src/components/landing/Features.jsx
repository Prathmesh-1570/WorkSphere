import { FiBarChart2, FiCalendar, FiCheckSquare, FiClock, FiTrendingUp, FiUsers } from 'react-icons/fi'

const features = [
  {
    icon: FiUsers,
    title: 'Team Management',
    description: 'Centralized employee records and org structures'
  },
  {
    icon: FiClock,
    title: 'Time Tracking',
    description: 'Automated logs and attendance tracking'
  },
  {
    icon: FiBarChart2,
    title: 'Reports & Analytics',
    description: 'KPIs, productivity metrics, and insights'
  },
  {
    icon: FiCheckSquare,
    title: 'Task Management',
    description: 'Assign work and track real-time progress'
  },
  {
    icon: FiCalendar,
    title: 'Leave & Attendance',
    description: 'PTO approvals and holiday calendars'
  },
  {
    icon: FiTrendingUp,
    title: 'Performance Tracking',
    description: 'Goal setting, reviews, and recognition'
  }
]

function Features() {
  return (
    <section className="lp-section" id="features">
      <div className="lp-section-head">
        <h2>Complete workforce management</h2>
      </div>
      <div className="lp-feature-grid">
        {features.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.title} className="lp-feature-card">
              <div className="lp-icon-wrap">
                <Icon />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Features
