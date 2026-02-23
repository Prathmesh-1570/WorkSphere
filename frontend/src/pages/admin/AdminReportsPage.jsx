import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import { FiUsers, FiTrendingUp, FiCalendar, FiFileText, FiFile } from 'react-icons/fi'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getAdminEmployees, getAdminManagers, getAdminReports, getAdminRequests, getAdminTasks, getAttendanceReport, getPayrollReport } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'
import { exportCsvReport, exportPdfReport } from '../../services/reportService'

const toMonthKey = (value) => {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleString('en-US', { month: 'short' })
}

const normalizeStatus = (value) => String(value || '').trim().toLowerCase()

export default function AdminReportsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [adminReports, setAdminReports] = useState(null)
  const [tasks, setTasks] = useState([])
  const [requests, setRequests] = useState([])
  const [employees, setEmployees] = useState([])
  const [managers, setManagers] = useState([])
  const [attendanceRows, setAttendanceRows] = useState([])
  const [payrollRows, setPayrollRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  useEffect(() => {
    let mounted = true
    const loadData = async () => {
      try {
        setLoading(true)
        const [reportsData, tasksData, requestsData, employeesData, managersData, attendanceData, payrollData] = await Promise.all([
          getAdminReports(companyId),
          getAdminTasks(companyId),
          getAdminRequests(companyId),
          getAdminEmployees(companyId),
          getAdminManagers(companyId),
          getAttendanceReport(companyId),
          getPayrollReport(companyId)
        ])
        if (!mounted) return
        setAdminReports(reportsData || null)
        setTasks(Array.isArray(tasksData) ? tasksData : [])
        setRequests(Array.isArray(requestsData) ? requestsData : [])
        setEmployees(Array.isArray(employeesData) ? employeesData : [])
        setManagers(Array.isArray(managersData) ? managersData : [])
        setAttendanceRows(Array.isArray(attendanceData) ? attendanceData : [])
        setPayrollRows(Array.isArray(payrollData) ? payrollData : [])
      } catch (error) {
        if (!mounted) return
        setAdminReports(null)
        setTasks([])
        setRequests([])
        setEmployees([])
        setManagers([])
        setAttendanceRows([])
        setPayrollRows([])
        setFeedback({
          type: 'error',
          message: error?.response?.data?.message || error?.message || 'Failed to load reports data.'
        })
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadData()
    return () => { mounted = false }
  }, [companyId])

  const reports = useMemo(() => {
    const completedTasks = tasks.filter((task) => {
      const status = normalizeStatus(task.status)
      return status === 'completed' || status === 'done' || status === 'closed'
    }).length

    const pendingRequests = requests.filter((request) => {
      const status = normalizeStatus(request.status)
      return status === 'pending' || status === 'open' || status === 'submitted'
    }).length

    const pendingLeaves = requests.filter((request) => {
      const status = normalizeStatus(request.status)
      const type = normalizeStatus(request.type || request.requestType || request.category)
      const isPending = status === 'pending' || status === 'open' || status === 'submitted'
      return isPending && type.includes('leave')
    }).length

    const attendancePresent = attendanceRows.filter((row) => {
      const status = normalizeStatus(row.status)
      return status === 'present' || status === 'on-time' || status === 'ontime'
    }).length
    const attendanceRate = attendanceRows.length
      ? Math.round((attendancePresent / attendanceRows.length) * 100)
      : 0

    const payrollProcessed = payrollRows.filter((row) => {
      const status = normalizeStatus(row.status)
      return status === 'processed' || status === 'paid' || status === 'completed'
    }).length
    const payrollPending = payrollRows.filter((row) => {
      const status = normalizeStatus(row.status)
      return status === 'pending' || status === 'draft' || status === 'queued'
    }).length

    return {
      totalEmployees: adminReports?.totalEmployees ?? employees.length,
      totalManagers: adminReports?.totalManagers ?? managers.length,
      attendanceRate: adminReports?.attendanceRate ?? attendanceRate,
      averagePerformanceScore: adminReports?.averagePerformanceScore ?? 0,
      pendingLeaves: adminReports?.pendingLeaves ?? pendingLeaves,
      pendingRequests: adminReports?.pendingRequests ?? pendingRequests,
      completedTasks,
      totalTasks: adminReports?.totalTasks ?? tasks.length,
      payrollProcessed: adminReports?.payrollProcessed ?? payrollProcessed,
      payrollPending: adminReports?.payrollPending ?? payrollPending
    }
  }, [adminReports, attendanceRows, employees.length, managers.length, payrollRows, requests, tasks])

  const taskData = [
    { name: 'Completed', value: reports.completedTasks },
    { name: 'Pending', value: Math.max(reports.totalTasks - reports.completedTasks, 0) }
  ]

  const leaveData = [
    ...Object.entries(
      requests.reduce((acc, request) => {
        const type = normalizeStatus(request.type || request.requestType || request.category)
        if (!type.includes('leave')) return acc
        const month = toMonthKey(request.createdAt || request.requestDate || request.date)
        if (!month) return acc
        acc[month] = (acc[month] || 0) + 1
        return acc
      }, {})
    ).map(([month, count]) => ({ month, count }))
  ]

  const employeeGrowth = [
    ...Object.entries(
      [...employees, ...managers].reduce((acc, person) => {
        const month = toMonthKey(person.createdAt)
        const key = month || 'Current'
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})
    ).map(([month, count]) => ({ month, count }))
  ]

  const COLORS = ['#22c55e', '#ef4444']

  const reportRows = [
    { metric: 'Total Employees', value: reports.totalEmployees },
    { metric: 'Total Managers', value: reports.totalManagers },
    { metric: 'Attendance Rate', value: `${reports.attendanceRate}%` },
    { metric: 'Average Performance', value: reports.averagePerformanceScore },
    { metric: 'Pending Leaves', value: reports.pendingLeaves },
    { metric: 'Pending Requests', value: reports.pendingRequests },
    { metric: 'Completed Tasks', value: reports.completedTasks },
    { metric: 'Total Tasks', value: reports.totalTasks },
    { metric: 'Payroll Processed', value: reports.payrollProcessed },
    { metric: 'Payroll Pending', value: reports.payrollPending }
  ]

  const onExportExcel = async () => {
    await exportCsvReport(reportRows, 'admin-reports.xlsx.csv')
  }

  const onExportPdf = async () => {
    await exportPdfReport(reportRows, 'admin-reports.pdf', 'Admin Reports & Analytics')
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Reports & Analytics</h1>
          <p className="dash-page-subtitle">Comprehensive company reports and insights</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-secondary" onClick={onExportExcel}>
            <FiFileText /> Export Excel
          </button>
          <button className="btn btn-primary" onClick={onExportPdf}>
            <FiFile /> Export PDF
          </button>
        </div>
      </div>

      {feedback.message ? <div className="dash-card">{feedback.message}</div> : null}

      <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
        <DashboardStatCard title="Total Employees" value={reports.totalEmployees} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Total Managers" value={reports.totalManagers} icon={FiUsers} color="blue" />
        <DashboardStatCard title="Attendance Rate" value={`${reports.attendanceRate}%`} icon={FiCalendar} color="green" />
        <DashboardStatCard title="Avg Performance" value={`${reports.averagePerformanceScore}/100`} icon={FiTrendingUp} color="orange" />
        <DashboardStatCard title="Pending Leaves" value={reports.pendingLeaves} icon={FiCalendar} color="red" />
        <DashboardStatCard title="Pending Requests" value={reports.pendingRequests} icon={FiTrendingUp} color="red" />
        <DashboardStatCard title="Completed Tasks" value={reports.completedTasks} icon={FiTrendingUp} color="green" />
        <DashboardStatCard title="Payroll Pending" value={reports.payrollPending} icon={FiFileText} color="orange" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Task Completion Status</h3>
          </div>
          {loading ? (
            <p>Loading task status...</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={taskData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={90} fill="#8884d8" dataKey="value">
                  {taskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Leave Trends</h3>
          </div>
          {loading ? (
            <p>Loading leave trends...</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={leaveData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Employee Growth</h3>
          </div>
          {loading ? (
            <p>Loading growth chart...</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={employeeGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} name="Employee Count" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Payroll Summary</h3>
          </div>
          <div className="dash-grid dash-grid-2" style={{ marginBottom: 0 }}>
            <div className="dash-stat-card">
              <p className="dash-stat-title">Processed</p>
              <p className="dash-stat-value">{reports.payrollProcessed}</p>
            </div>
            <div className="dash-stat-card">
              <p className="dash-stat-title">Pending</p>
              <p className="dash-stat-value">{reports.payrollPending}</p>
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <p className="dash-text-muted" style={{ marginBottom: '0.5rem' }}>
              Processing Rate
            </p>
            <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${reports.payrollProcessed + reports.payrollPending > 0
                    ? ((reports.payrollProcessed / (reports.payrollProcessed + reports.payrollPending)) * 100).toFixed(1)
                    : '0.0'}%`,
                  background: 'linear-gradient(90deg, #22c55e, #16a34a)'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
