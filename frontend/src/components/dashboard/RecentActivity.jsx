function RecentActivity({ items = [], notifications = [] }) {
  return (
    <section className="grid-two">
      <div className="card">
        <h3>Recent Activity</h3>
        <div className="list-stack">
          {items.map((item) => (
            <div key={item.id} className="list-item">
              <p>{item.message}</p>
              <small>{item.time}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Notifications Preview</h3>
        <div className="list-stack">
          {notifications.slice(0, 4).map((item) => (
            <div key={item.id} className="list-item">
              <p>{item.message}</p>
              <small>{item.date}</small>
            </div>
          ))}
          {notifications.length === 0 ? <small className="muted">No notifications available.</small> : null}
        </div>
      </div>
    </section>
  )
}

export default RecentActivity
