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
  const notifRef = useRef(null)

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

  const resolveAvatar = () => {
    const direct = user?.profileImage || user?.avatarUrl || user?.photoUrl || ''
    if (direct) return direct

    const keySuffix = user?.id || user?.email || 'user'
    const roleKeyPrefix =
      normalizedRole === ROLE_IDS.MANAGER
        ? 'worksphere_manager_profile_photo_'
        : normalizedRole === ROLE_IDS.ADMIN
          ? 'worksphere_admin_profile_photo_'
          : 'worksphere_employee_profile_photo_'

    const roleKey = `${roleKeyPrefix}${keySuffix}`
    const employeeKey = `worksphere_employee_profile_photo_${keySuffix}`
    const managerKey = `worksphere_manager_profile_photo_${keySuffix}`
    const adminKey = `worksphere_admin_profile_photo_${keySuffix}`

    try {
      return (
        localStorage.getItem(roleKey) ||
        localStorage.getItem(employeeKey) ||
        localStorage.getItem(managerKey) ||
        localStorage.getItem(adminKey) ||
        ''
      )
    } catch {
      return ''
    }
  }

  const avatarUrl = resolveAvatar()

  const onMarkAllRead = async () => {
    const unread = (notifications || []).filter((item) => !item.read)
    await Promise.all(unread.map((item) => markNotificationRead(item.id)))
    setShowNotifications(false)
  }

  const onOpenProfile = () => {
    navigate(profilePath)
  }

  const onViewAllNotifications = () => {
    const notificationsPath =
      normalizedRole === ROLE_IDS.ADMIN
        ? '/dash/admin/notifications'
        : normalizedRole === ROLE_IDS.MANAGER
          ? '/dash/manager/notifications'
          : '/dash/employee/notifications'

    navigate(notificationsPath)
    setShowNotifications(false)
  }

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false)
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
              onViewAll={onViewAllNotifications}
            />
          )}
        </div>

        {/* Profile */}
        <div className="dash-navbar-item">
          <button 
            className="dash-profile-btn"
            onClick={onOpenProfile}
          >
            <div className="dash-avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Profile" className="dash-avatar-image" />
              ) : (
                <FiUser />
              )}
            </div>
            <div className="dash-profile-info">
              <span className="dash-profile-name">{user.name}</span>
              <span className="dash-profile-role">{user.role}</span>
            </div>
          </button>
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
