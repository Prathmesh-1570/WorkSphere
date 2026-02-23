import { NavLink } from 'react-router-dom'
import {
  FiBarChart2,
  FiUsers,
  FiGrid,
  FiClipboard,
  FiCheckSquare,
  FiCalendar,
  FiBell,
  FiPieChart,
  FiSettings,
  FiLogOut
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'

const items = [
  { label: 'Dashboard', path: '/app/dashboard', icon: FiBarChart2 },
  { label: 'Employees', path: '/app/employees', icon: FiUsers },
  { label: 'Departments', path: '/app/departments', icon: FiGrid },
  { label: 'Requests', path: '/app/requests', icon: FiClipboard },
  { label: 'Assignments', path: '/app/assignments', icon: FiCheckSquare },
  { label: 'Scheduling', path: '/app/scheduling', icon: FiCalendar },
  { label: 'Notifications', path: '/app/notifications', icon: FiBell },
  { label: 'Reports', path: '/app/reports', icon: FiPieChart },
  { label: 'Settings', path: '/app/settings', icon: FiSettings }
]

function Sidebar({ open, onNavigate }) {
  const { logout } = useAuth()

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-mark">WS</div>
        <div>
          <h1>WorkSphere</h1>
          <p>Workforce Management</p>
        </div>
      </div>

      <nav className="sidebar-menu">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              to={item.path}
              key={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onNavigate}
            >
              <Icon />
              <span>{item.label}</span>
            </NavLink>
          )
        })}

        <button type="button" className="sidebar-link logout-link" onClick={logout}>
          <FiLogOut />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  )
}

export default Sidebar
