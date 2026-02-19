import { useEffect, useState } from 'react'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import { getNotifications, markNotificationAsRead } from '../../services/notificationService'

function NotificationPage() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getNotifications()
        const payload = response?.data?.content || response?.data || []
        setNotifications(
          payload.length
            ? payload
            : [
                {
                  id: 1,
                  message: 'New assignment created for REQ-101',
                  type: 'INFO',
                  read: false,
                  date: '2026-02-18'
                },
                {
                  id: 2,
                  message: 'Request REQ-090 has been completed',
                  type: 'SUCCESS',
                  read: true,
                  date: '2026-02-17'
                }
              ]
        )
      } catch {
        setNotifications([
          {
            id: 1,
            message: 'New assignment created for REQ-101',
            type: 'INFO',
            read: false,
            date: '2026-02-18'
          },
          {
            id: 2,
            message: 'Request REQ-090 has been completed',
            type: 'SUCCESS',
            read: true,
            date: '2026-02-17'
          }
        ])
      }
    }

    load()
  }, [])

  const onMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id)
    } catch {
      // local fallback update
    }

    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)))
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
                <Button variant="ghost" onClick={() => onMarkRead(item.id)}>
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
