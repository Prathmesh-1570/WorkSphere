import { useState, useRef, useEffect } from 'react'
import { FiBell, FiSearch, FiUser, FiLogOut } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import NotificationDropdown from './NotificationDropdown'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../hooks/useApp'
import { normalizeRole, ROLE_IDS } from '../../utils/role'

function DashboardNavbar({ user = { name: 'Admin User', role: 'Administrator' } }) {
  const { logout } = useAuth()
  const { notifications, markNotificationRead } = useApp()
  const navigate = useNavigate()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const normalizedRole = normalizeRole(user?.role)

  const profilePath =
    normalizedRole === ROLE_IDS.ADMIN
      ? '/dash/admin/profile'
      : normalizedRole === ROLE_IDS.MANAGER
        ? '/dash/manager/profile'
        : '/dash/employee/profile'

  const unreadCount = (notifications || []).filter((n) => !n.read).length

  const normalizedNotifications = (notifications || []).map((item) => ({
    id: item.id,
    type: String(item.type || 'info').toLowerCase(),
    title: item.message || 'Notification',
    time: item.date || '',
    read: Boolean(item.read)
  }))

  const onMarkAllRead = async () => {
    const unread = (notifications || []).filter((item) => !item.read)
    await Promise.all(unread.map((item) => markNotificationRead(item.id)))
    setShowNotifications(false)
  }

  const onOpenProfile = () => {
    setShowProfile(false)
    navigate(profilePath)
  }

  const onLogout = () => {
    setShowProfile(false)
    logout()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="dash-navbar">
      <div className="dash-navbar-left">
        <div className="dash-search-bar">
          <FiSearch className="dash-search-icon" />
          <input 
            type="text" 
            placeholder="Search employees, schedules, payroll..." 
            className="dash-search-input"
          />
        </div>
      </div>

      <div className="dash-navbar-right">
        {/* Notifications */}
        <div className="dash-navbar-item" ref={notifRef}>
          <button 
            className="dash-icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <FiBell />
            {unreadCount > 0 && (
              <span className="dash-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <NotificationDropdown
              notifications={normalizedNotifications}
              onMarkAllRead={onMarkAllRead}
              onViewAll={() => setShowNotifications(false)}
            />
          )}
        </div>

        {/* Profile */}
        <div className="dash-navbar-item" ref={profileRef}>
          <button 
            className="dash-profile-btn"
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="dash-avatar">
              <FiUser />
            </div>
            <div className="dash-profile-info">
              <span className="dash-profile-name">{user.name}</span>
              <span className="dash-profile-role">{user.role}</span>
            </div>
          </button>

          {showProfile && (
            <div className="dash-dropdown dash-profile-dropdown">
              <div className="dash-dropdown-body">
                <button className="dash-dropdown-item" onClick={onOpenProfile}>
                  <FiUser />
                  <span>My Profile</span>
                </button>
                <div className="dash-dropdown-divider"></div>
                <button className="dash-dropdown-item danger" onClick={onLogout}>
                  <FiLogOut />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="dash-navbar-item">
          <button
            className="dash-icon-btn"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
          >
            <FiLogOut />
          </button>
        </div>
      </div>
    </header>
  )
}

export default DashboardNavbar
