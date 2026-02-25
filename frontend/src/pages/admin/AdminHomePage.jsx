import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiUsers, FiCheckCircle, FiTrendingUp, FiClipboard, FiAlertCircle, FiBell, FiCalendar, FiClock, FiDollarSign, FiBarChart2, FiMessageSquare } from 'react-icons/fi'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { getAdminReports, getAnnouncements } from '../../services/adminService'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/admin-dashboard-enhanced.css'

function AdminHomePage() {
  const navigate = useNavigate()
  const { employees, managers, notifications } = useApp()
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [announcements, setAnnouncements] = useState([])
  const [adminReports, setAdminReports] = useState(null)

  useEffect(() => {
    let mounted = true
    const loadData = async () => {
      try {
        const [reportsData, announcementsData] = await Promise.all([
          getAdminReports(companyId),
          getAnnouncements(companyId)
        ])
        if (!mounted) return
        setAdminReports(reportsData || null)
        setAnnouncements(Array.isArray(announcementsData) ? announcementsData : [])
      } catch {
        if (!mounted) return
      }
    }
    loadData()
    return () => { mounted = false }
  }, [companyId])

  const totalEmployees = adminReports?.totalEmployees ?? employees.length
  const totalManagers = adminReports?.totalManagers ?? managers.length
  const activeManagers = useMemo(() => managers.filter(m => m.active).length, [managers])
  const todayAttendance = { present: adminReports?.todayAttendance || 0 }
  const pendingRequests = adminReports?.pendingRequests ?? 0
  const pendingTasks = adminReports?.pendingTasks ?? 0
  const avgPerformance = adminReports?.averagePerformanceScore ?? 82
  const attendanceRate = totalEmployees > 0 ? Math.round((todayAttendance.present / totalEmployees) * 100) : 0
  const engagementLevel = avgPerformance >= 85 ? 'High' : avgPerformance >= 70 ? 'Moderate' : 'Needs Attention'
  const openItems = pendingRequests + pendingTasks

  const adminModules = [
    { label: 'Employee Management', icon: FiUsers, path: '/dash/admin/employees' },
    { label: 'Shift Roster', icon: FiCalendar, path: '/dash/admin/shift-roster' },
    { label: 'Attendance', icon: FiClock, path: '/dash/admin/attendance' },
    { label: 'Leave', icon: FiCalendar, path: '/dash/admin/leave' },
    { label: 'Payroll', icon: FiDollarSign, path: '/dash/admin/payroll' },
    { label: 'Reports', icon: FiBarChart2, path: '/dash/admin/reports' },
    { label: 'Announcements', icon: FiBell, path: '/dash/admin/announcements' },
    { label: 'Messages', icon: FiMessageSquare, path: '/dash/admin/messages' },
    { label: 'Holidays', icon: FiCalendar, path: '/dash/admin/holidays' }
  ]

  const adminPriorities = [
    {
      title: 'Review Pending Requests',
      value: pendingRequests,
      path: '/dash/admin/requests'
    },
    {
      title: 'Track Pending Tasks',
      value: pendingTasks,
      path: '/dash/admin/tasks'
    },
    {
      title: 'Check Attendance Issues',
      value: Math.max(totalEmployees - todayAttendance.present, 0),
      path: '/dash/admin/attendance'
    },
    {
      title: 'Open Reports Center',
      value: totalEmployees,
      path: '/dash/admin/reports'
    }
  ]

  const announcementColumns = [
    { key: 'title', label: 'Announcement', sortable: false },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'postedAt', label: 'Posted', sortable: true }
  ]

  const notificationColumns = [
    { key: 'message', label: 'Notification', sortable: false },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'time', label: 'Time', sortable: true }
  ]

  const attendanceData = [
    { date: '2026-02-17', present: 149, absent: 1 },
    { date: '2026-02-18', present: 147, absent: 3 },
    { date: '2026-02-19', present: 148, absent: 2 },
    { date: '2026-02-20', present: 145, absent: 5 }
  ]

  const payrollData = [
    { month: 'Dec', processed: 145, pending: 5 },
    { month: 'Jan', processed: 148, pending: 2 },
    { month: 'Feb', processed: 140, pending: 10 }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="admin-dashboard-wrapper">
        <div className="dash-page-header">
          <div>
            <h1 className="dash-page-title">Admin Dashboard</h1>
            <p className="dash-page-subtitle">Overview and quick access to all admin pages available on the sidebar</p>
          </div>
        </div>

        <div className="dash-card admin-modules-card">
          <h3 className="dash-card-title">Admin Pages</h3>
          <div className="admin-modules-grid">
            {adminModules.map((module) => {
              const Icon = module.icon
              return (
                <button
                  key={module.path}
                  type="button"
                  className="admin-module-item"
                  onClick={() => navigate(module.path)}
                >
                  <span className="admin-module-icon"><Icon /></span>
                  <span className="admin-module-label">{module.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="dash-grid dash-grid-6 admin-stats-enhanced">
          <div className="stat-card-wrapper stat-card-animate-1">
            <DashboardStatCard title="Total Employees" value={totalEmployees} icon={FiUsers} color="primary" />
          </div>
          <div className="stat-card-wrapper stat-card-animate-2">
            <DashboardStatCard title="Total Managers" value={totalManagers} icon={FiUsers} color="secondary" />
          </div>
          <div className="stat-card-wrapper stat-card-animate-3">
            <DashboardStatCard title="Today Attendance" value={`${todayAttendance.present}`} icon={FiCheckCircle} color="green" />
          </div>
          <div className="stat-card-wrapper stat-card-animate-4">
            <DashboardStatCard title="Pending Requests" value={pendingRequests} icon={FiClipboard} color="orange" />
          </div>
          <div className="stat-card-wrapper stat-card-animate-5">
            <DashboardStatCard title="Pending Tasks" value={pendingTasks} icon={FiAlertCircle} color="red" />
          </div>
          <div className="stat-card-wrapper stat-card-animate-6">
            <DashboardStatCard title="Avg Performance" value={`${avgPerformance}/100`} icon={FiTrendingUp} color="purple" />
          </div>
        </div>

        <div className="dash-grid dash-grid-3 admin-overview-row">
          <div className="dash-card admin-overview-card">
            <h4 className="admin-overview-title">Attendance Rate</h4>
            <p className="admin-overview-value">{attendanceRate}%</p>
            <p className="admin-overview-subtext">{todayAttendance.present} present out of {totalEmployees} employees</p>
          </div>
          <div className="dash-card admin-overview-card">
            <h4 className="admin-overview-title">Engagement Level</h4>
            <p className="admin-overview-value">{engagementLevel}</p>
            <p className="admin-overview-subtext">Based on average performance score of {avgPerformance}/100</p>
          </div>
          <div className="dash-card admin-overview-card">
            <h4 className="admin-overview-title">Open Operational Items</h4>
            <p className="admin-overview-value">{openItems}</p>
            <p className="admin-overview-subtext">{pendingRequests} requests and {pendingTasks} pending tasks</p>
          </div>
        </div>

        <div className="dash-card admin-priorities-card">
          <div className="admin-priorities-header">
            <h3 className="dash-card-title">Admin Priorities</h3>
            <span className="admin-priorities-meta">Active Managers: {activeManagers}/{totalManagers}</span>
          </div>
          <div className="admin-priorities-grid">
            {adminPriorities.map((item) => (
              <button
                key={item.title}
                type="button"
                className="admin-priority-item"
                onClick={() => navigate(item.path)}
              >
                <span className="admin-priority-label">{item.title}</span>
                <span className="admin-priority-value">{item.value}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="dash-grid dash-grid-2 admin-charts-section">
          <div className="dash-card admin-chart-card">
            <h3 className="dash-card-title">Weekly Attendance Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" style={{ fontSize: '12px' }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="var(--dash-success)" strokeWidth={2.5} name="Present" />
                <Line type="monotone" dataKey="absent" stroke="var(--dash-danger)" strokeWidth={2.5} name="Absent" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="dash-card admin-chart-card">
            <h3 className="dash-card-title">Payroll Processing Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={payrollData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="processed" stackId="a" fill="var(--dash-success)" />
                <Bar dataKey="pending" stackId="a" fill="var(--dash-warning)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dash-grid dash-grid-2 admin-tables-section">
          <div className="dash-card admin-table-card">
            <h3 className="dash-card-title">Recent Announcements</h3>
            <DataTable columns={announcementColumns} data={announcements.slice(0, 5)} />
          </div>

          <div className="dash-card admin-table-card">
            <h3 className="dash-card-title">System Notifications</h3>
            <DataTable columns={notificationColumns} data={notifications.slice(0, 5)} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminHomePage
