import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import { useApp } from '../../hooks/useApp'

function NotificationPage() {
  const { notifications, markNotificationRead } = useApp()

  const handleMarkRead = async (id) => {
    await markNotificationRead(id)
  }

  return (
    <section className="card">
      <h3>Notifications</h3>
      <div className="list-stack">
        {notifications.map((item) => (
          <article className="list-item" key={item.id}>
            <div className="list-item-head">
              <p>{item.message}</p>
              <Badge text={item.read ? 'Read' : 'Unread'} type={item.read ? 'success' : 'warning'} />
            </div>
            <div className="inline-actions">
              <small>{item.type} • {item.date}</small>
              {!item.read ? (
                <Button variant="ghost" onClick={() => handleMarkRead(item.id)}>
                  Mark as Read
                </Button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default NotificationPage
