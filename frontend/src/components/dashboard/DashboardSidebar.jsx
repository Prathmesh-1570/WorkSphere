import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  FiHome,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiBarChart2,
  FiMenu,
  FiX,
  FiClock,
  FiTrendingUp,
  FiBell,
  FiMessageSquare,
  FiClipboard,
  FiCheckSquare
} from 'react-icons/fi'
import { normalizeRole, ROLE_LABELS, ROLE_IDS } from '../../utils/role'
import { useAuth } from '../../hooks/useAuth'

const roleNav = {
  [ROLE_IDS.ADMIN]: [
    { id: 'admin-dashboard', label: 'Dashboard', icon: FiHome, path: '/dash/admin' },
    { id: 'admin-employees', label: 'Employee Management', icon: FiUsers, path: '/dash/admin/employees' },
    { id: 'admin-shift-roster', label: 'Shift Roster', icon: FiCalendar, path: '/dash/admin/shift-roster' },
    { id: 'admin-attendance', label: 'Attendance', icon: FiClock, path: '/dash/admin/attendance' },
    { id: 'admin-leave', label: 'Leave', icon: FiCalendar, path: '/dash/admin/leave' },
    { id: 'admin-payroll', label: 'Payroll', icon: FiDollarSign, path: '/dash/admin/payroll' },
    { id: 'admin-reports', label: 'Reports', icon: FiBarChart2, path: '/dash/admin/reports' },
    { id: 'admin-announcements', label: 'Announcements', icon: FiBell, path: '/dash/admin/announcements' },
    { id: 'admin-messages', label: 'Messages', icon: FiMessageSquare, path: '/dash/admin/messages' },
    { id: 'admin-holidays', label: 'Holidays', icon: FiCalendar, path: '/dash/admin/holidays' }
  ],
  [ROLE_IDS.MANAGER]: [
    { id: 'manager-dashboard', label: 'Dashboard', icon: FiHome, path: '/dash/manager' },
    { id: 'manager-team', label: 'Team', icon: FiUsers, path: '/dash/manager/team' },
    { id: 'manager-shift-roster', label: 'Shift Roster', icon: FiCalendar, path: '/dash/manager/shift-roster' },
    { id: 'manager-attendance', label: 'Attendance', icon: FiClock, path: '/dash/manager/attendance' },
    { id: 'manager-leave', label: 'Leave Approvals', icon: FiCalendar, path: '/dash/manager/leave' },
    { id: 'manager-tasks', label: 'Tasks', icon: FiCheckSquare, path: '/dash/manager/tasks' },
    { id: 'manager-requests', label: 'Requests', icon: FiClipboard, path: '/dash/manager/requests' },
    { id: 'manager-performance', label: 'Performance', icon: FiTrendingUp, path: '/dash/manager/performance' },
    { id: 'manager-payroll', label: 'Payroll', icon: FiDollarSign, path: '/dash/manager/payroll' },
    { id: 'manager-reports', label: 'Reports', icon: FiBarChart2, path: '/dash/manager/reports' },
    { id: 'manager-announcements', label: 'Announcements', icon: FiBell, path: '/dash/manager/announcements' },
    { id: 'manager-messages', label: 'Messages', icon: FiMessageSquare, path: '/dash/manager/messages' }
  ],
  [ROLE_IDS.EMPLOYEE]: [
    { id: 'employee-home', label: 'Employee Dashboard', icon: FiHome, path: '/dash/employee' },
    { id: 'employee-shift-roster', label: 'Shift Roster', icon: FiCalendar, path: '/dash/employee/shift-roster' },
    { id: 'employee-attendance', label: 'Attendance', icon: FiClock, path: '/dash/employee/attendance' },
    { id: 'employee-leave', label: 'Leave', icon: FiCalendar, path: '/dash/employee/leave' },
    { id: 'employee-payroll', label: 'Payroll', icon: FiDollarSign, path: '/dash/employee/payroll' },
    { id: 'employee-performance', label: 'Performance', icon: FiTrendingUp, path: '/dash/employee/performance' },
    { id: 'employee-tasks', label: 'Tasks', icon: FiCheckSquare, path: '/dash/employee/tasks' },
    { id: 'employee-requests', label: 'Requests', icon: FiClipboard, path: '/dash/employee/requests' },
    { id: 'employee-announcements', label: 'Announcements', icon: FiBell, path: '/dash/employee/announcements' },
    { id: 'employee-messages', label: 'Messages', icon: FiMessageSquare, path: '/dash/employee/messages' },
    { id: 'employee-holidays', label: 'Holiday Calendar', icon: FiCalendar, path: '/dash/employee/holidays' }
  ]
}

function DashboardSidebar({ selectedPlan = 'all-in-one', role = 'Employee' }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const normalizedRole = normalizeRole(role)
  const roleLabel = ROLE_LABELS[normalizedRole] || ROLE_LABELS[ROLE_IDS.EMPLOYEE]

  const isActive = (path) => location.pathname === path

  const handleNavigation = (item) => {
    if (item.action === 'logout') {
      logout()
      navigate('/login', { replace: true })
      return
    }
    navigate(item.path)
    setMobileOpen(false)
  }

  const handleLogoClick = () => {
    if (collapsed) {
      setCollapsed(false)
    }
  }

  const menuItems = roleNav[normalizedRole] || roleNav[ROLE_IDS.EMPLOYEE]
  const filteredMenuItems = menuItems

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        className="dash-mobile-menu-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <FiX /> : <FiMenu />}
      </button>

      {/* Sidebar */}
      <aside className={`dash-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="dash-sidebar-header">
          <button type="button" className="dash-logo dash-logo-button" onClick={handleLogoClick}>
            <span className="dash-logo-icon">WS</span>
            {!collapsed && <span className="dash-logo-text">WorkSphere</span>}
          </button>
          {!collapsed && (
            <button
              className="dash-collapse-btn"
              onClick={() => setCollapsed(!collapsed)}
            >
              <FiMenu />
            </button>
          )}
        </div>

        <nav className="dash-sidebar-nav">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`dash-nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => handleNavigation(item)}
              >
                <Icon className="dash-nav-icon" />
                {!collapsed && <span className="dash-nav-label">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-plan-badge">
            {!collapsed && (
              <span className="dash-plan-label">
                {roleLabel} Dashboard
              </span>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="dash-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  )
}

export default DashboardSidebar
