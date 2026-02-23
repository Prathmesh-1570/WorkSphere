import { useEffect, useMemo, useState } from 'react'
import { FiUsers, FiCheckCircle, FiTrendingUp, FiClipboard, FiDollarSign, FiAlertCircle, FiCalendar, FiBell } from 'react-icons/fi'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { getAdminReports, getAnnouncements } from '../../services/adminService'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'

function AdminHomePage() {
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
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Admin Dashboard</h1>
          <p className="dash-page-subtitle">Company overview with employee management, payroll, and reporting</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-6">
        <DashboardStatCard title="Total Employees" value={totalEmployees} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Total Managers" value={totalManagers} icon={FiUsers} color="secondary" />
        <DashboardStatCard title="Today Attendance" value={`${todayAttendance.present}`} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Pending Requests" value={pendingRequests} icon={FiClipboard} color="orange" />
        <DashboardStatCard title="Pending Tasks" value={pendingTasks} icon={FiAlertCircle} color="red" />
        <DashboardStatCard title="Avg Performance" value={`${avgPerformance}/100`} icon={FiTrendingUp} color="purple" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title">Weekly Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" style={{ fontSize: '12px' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="present" stroke="#2ecc71" strokeWidth={2} name="Present" />
              <Line type="monotone" dataKey="absent" stroke="#e74c3c" strokeWidth={2} name="Absent" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Payroll Processing Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={payrollData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="processed" stackId="a" fill="#2ecc71" />
              <Bar dataKey="pending" stackId="a" fill="#f39c12" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title">Recent Announcements</h3>
          <DataTable columns={announcementColumns} data={announcements.slice(0, 5)} />
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">System Notifications</h3>
          <DataTable columns={notificationColumns} data={notifications.slice(0, 5)} />
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminHomePage
