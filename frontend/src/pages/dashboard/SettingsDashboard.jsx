import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { FiShield, FiBell, FiUsers, FiSettings } from 'react-icons/fi'

function SettingsDashboard() {
  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Settings</h1>
          <p className="dash-page-subtitle">Workspace configuration and preferences</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title"><FiUsers /> Team Access</h3>
          <p className="dash-text-muted">Manage roles and permissions for Admins and Managers.</p>
          <button className="dash-btn dash-btn-secondary">Manage Access</button>
        </div>
        <div className="dash-card">
          <h3 className="dash-card-title"><FiBell /> Notifications</h3>
          <p className="dash-text-muted">Customize alerts for payroll, scheduling, and HR updates.</p>
          <button className="dash-btn dash-btn-secondary">Configure Alerts</button>
        </div>
        <div className="dash-card">
          <h3 className="dash-card-title"><FiShield /> Security</h3>
          <p className="dash-text-muted">Single sign-on, MFA, and audit logs.</p>
          <button className="dash-btn dash-btn-secondary">Security Settings</button>
        </div>
        <div className="dash-card">
          <h3 className="dash-card-title"><FiSettings /> Workspace</h3>
          <p className="dash-text-muted">Company profile, locations, and billing preferences.</p>
          <button className="dash-btn dash-btn-secondary">Workspace Settings</button>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default SettingsDashboard
