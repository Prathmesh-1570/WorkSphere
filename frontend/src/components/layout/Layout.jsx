import { Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { getNotifications } from '../../services/notificationService'

const fallbackNotifications = [
  { id: 1, message: 'New request submitted by Jane Doe', date: '2 mins ago', read: false },
  { id: 2, message: 'Assignment updated for Q1 Audit', date: '1 hour ago', read: true }
]

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await getNotifications({ page: 1, size: 6 })
        const payload = response?.data?.content || response?.data || []
        setNotifications(Array.isArray(payload) ? payload : fallbackNotifications)
      } catch {
        setNotifications(fallbackNotifications)
      }
    }

    loadNotifications()
  }, [])

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main-layout">
        <Navbar
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          sidebarOpen={sidebarOpen}
          notifications={notifications}
        />
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
