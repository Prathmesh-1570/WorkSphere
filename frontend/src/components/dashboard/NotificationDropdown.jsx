function NotificationDropdown({ notifications = [], onMarkAllRead, onViewAll }) {
  return (
    <div className="dash-dropdown dash-notifications-dropdown">
      <div className="dash-dropdown-header">
        <h4>Notifications</h4>
        <button className="dash-text-btn" onClick={onMarkAllRead}>Mark all read</button>
      </div>
      <div className="dash-dropdown-body">
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`dash-notification-item ${notif.read ? 'read' : ''}`}
            >
              <div className={`dash-notif-indicator ${notif.type}`}></div>
              <div className="dash-notif-content">
                <p className="dash-notif-title">{notif.title}</p>
                <span className="dash-notif-time">{notif.time}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="dash-table-empty">No notifications</div>
        )}
      </div>
      <div className="dash-dropdown-footer">
        <button className="dash-text-btn" onClick={onViewAll}>View all notifications</button>
      </div>
    </div>
  )
}

export default NotificationDropdown
