import { useMemo, useState } from 'react'
import { FiBell, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../hooks/useApp'

const titleMap = {
  '/app/dashboard': 'Dashboard',
  '/app/employees': 'Employees',
  '/app/users': 'Employees',
  '/app/departments': 'Departments',
  '/app/requests': 'Requests',
  '/app/assignments': 'Assignments',
  '/app/scheduling': 'Scheduling',
  '/app/notifications': 'Notifications',
  '/app/reports': 'Reports',
  '/app/settings': 'Settings'
}

function Navbar({ onToggleSidebar, sidebarOpen, notifications = [], onMarkRead }) {
  const location = useLocation()
  const { auth } = useAuth()
  const { theme, toggleTheme } = useApp()
  const [showPreview, setShowPreview] = useState(false)

  const title = useMemo(() => {
    const match = Object.keys(titleMap).find((path) => location.pathname.startsWith(path))
    return match ? titleMap[match] : 'WorkSphere'
  }, [location.pathname])

  const unreadCount = notifications.filter((item) => !item.read).length

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn mobile-only" onClick={onToggleSidebar}>
          {sidebarOpen ? <FiX /> : <FiMenu />}
        </button>
        <div>
          <h2>{title}</h2>
          <p>Workforce & Request Management System</p>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="notification-wrap">
          <button type="button" className="icon-btn" onClick={() => setShowPreview((prev) => !prev)}>
            <FiBell />
            {unreadCount > 0 ? <span className="notification-dot">{unreadCount}</span> : null}
          </button>
          {showPreview ? (
            <div className="notification-preview">
              <h4>Recent Notifications</h4>
              {notifications.slice(0, 4).map((item) => (
                <div key={item.id} className="notification-item">
                  <p>{item.message}</p>
                  <small>
                    {item.date}{' '}
                    {!item.read ? (
                      <button type="button" className="link-btn" onClick={() => onMarkRead?.(item.id)}>
                        Mark read
                      </button>
                    ) : null}
                  </small>
                </div>
              ))}
              {notifications.length === 0 ? <p className="muted">No notifications yet.</p> : null}
            </div>
          ) : null}
        </div>

        <button type="button" className="icon-btn" onClick={toggleTheme} title="Toggle dark mode">
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </button>

        <div className="profile-box">
          <div className="avatar">{auth?.user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div>
            <strong>{auth?.user?.name || 'User'}</strong>
            <p>
              {auth?.user?.role || 'Employee'}
              {auth?.user?.department ? ` • ${auth.user.department}` : ''}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
