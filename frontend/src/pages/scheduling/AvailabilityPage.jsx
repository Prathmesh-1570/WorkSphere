import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'

function AvailabilityPage() {
  const { employees } = useApp()

  const active = employees.filter((e) => String(e.status).toLowerCase() === 'active')
  const onLeave = employees.filter((e) => String(e.status).toLowerCase().includes('leave'))

  return (
    <DashboardLayout selectedPlan="scheduling">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Availability</h1>
          <p className="dash-page-subtitle">Snapshot of who’s available for scheduling</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Available staff</h3>
            <span className="dash-text-muted">{active.length} active</span>
          </div>
          <div className="dash-availability-grid">
            {active.slice(0, 10).map((emp) => (
              <div key={emp.id} className="dash-availability-item">
                <div className="dash-availability-avatar">
                  <img src={emp.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name || 'User')}`} alt={emp.name} />
                </div>
                <div className="dash-availability-info">
                  <p className="dash-availability-name">{emp.name}</p>
                  <span className="dash-availability-dept">{emp.department}</span>
                </div>
                <div className="dash-status-indicator active">Active</div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Out of office</h3>
            <span className="dash-text-muted">{onLeave.length} on leave</span>
          </div>
          <div className="dash-availability-grid">
            {onLeave.slice(0, 10).map((emp) => (
              <div key={emp.id} className="dash-availability-item">
                <div className="dash-availability-avatar">
                  <img src={emp.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name || 'User')}`} alt={emp.name} />
                </div>
                <div className="dash-availability-info">
                  <p className="dash-availability-name">{emp.name}</p>
                  <span className="dash-availability-dept">{emp.department}</span>
                </div>
                <div className="dash-status-indicator on-leave">On Leave</div>
              </div>
            ))}
            {onLeave.length === 0 ? <p className="dash-text-muted">No one is currently out.</p> : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AvailabilityPage

