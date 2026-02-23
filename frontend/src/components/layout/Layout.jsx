import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import Footer from './Footer'
import { useApp } from '../../hooks/useApp'

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { notifications, markNotificationRead } = useApp()

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main-layout">
        <Navbar
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          sidebarOpen={sidebarOpen}
          notifications={notifications}
          onMarkRead={markNotificationRead}
        />
        <main className="page-container">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default Layout
