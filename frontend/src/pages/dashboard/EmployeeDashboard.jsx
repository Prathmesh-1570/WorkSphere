import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { FiCheckCircle, FiClock, FiCalendar, FiDollarSign, FiClipboard, FiCheckSquare } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { getMyTasks } from '../../services/taskService'
import { getMyAttendance, getTodayAttendance } from '../../services/attendanceService'
import { getMyPayrolls } from '../../services/payrollService'
import { getEmployeeRequests } from '../../services/employeeRequestService'
import { getMyLeaves } from '../../services/leaveService'

function EmployeeDashboard() {
  const { auth } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tasks, setTasks] = useState([])
  const [requests, setRequests] = useState([])
  const [attendanceRows, setAttendanceRows] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [leaves, setLeaves] = useState([])
  const [payrolls, setPayrolls] = useState([])

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [taskRows, attendanceData, todayData, payrollRows, requestResponse, leaveRows] = await Promise.all([
          getMyTasks().catch(() => []),
          getMyAttendance().catch(() => []),
          getTodayAttendance().catch(() => null),
          getMyPayrolls().catch(() => []),
          getEmployeeRequests().catch(() => ({ data: [] })),
          getMyLeaves().catch(() => [])
        ])

        setTasks(Array.isArray(taskRows) ? taskRows : [])
        setAttendanceRows(Array.isArray(attendanceData) ? attendanceData : [])
        setTodayAttendance(todayData || null)
        setPayrolls(Array.isArray(payrollRows) ? payrollRows : [])
        setRequests(Array.isArray(requestResponse?.data) ? requestResponse.data : [])
        setLeaves(Array.isArray(leaveRows) ? leaveRows : [])
      } catch (dashboardError) {
        console.error('Failed to load employee dashboard data:', dashboardError)
        setError('Some dashboard data could not be loaded right now.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const employeeName = auth?.user?.name || auth?.user?.email || 'Employee'

  const stats = useMemo(() => {
    const totalAttendance = attendanceRows.length
    const presentCount = attendanceRows.filter((row) => !!row?.checkIn).length
    const attendanceRate = totalAttendance ? Math.round((presentCount / totalAttendance) * 100) : 0
    const pendingTasks = tasks.filter((task) => String(task.status || '').toLowerCase() !== 'completed').length
    const completedTasks = tasks.filter((task) => String(task.status || '').toLowerCase() === 'completed').length
    const pendingRequests = requests.filter((item) => String(item.status || '').toLowerCase() === 'pending').length
    const latestPayroll = payrolls[0]
    const monthlyNet = Number(latestPayroll?.netSalary || 0)
    const approvedLeaves = leaves.filter((item) => String(item.status || '').toLowerCase() === 'approved').length

    return {
      attendanceRate,
      pendingTasks,
      completedTasks,
      pendingRequests,
      monthlyNet,
      approvedLeaves,
      todayStatus: todayAttendance?.checkIn ? 'Present' : 'Not marked'
    }
  }, [attendanceRows, leaves, payrolls, requests, tasks, todayAttendance])

  const recentTasks = useMemo(
    () => tasks.slice(0, 6).map((task) => ({
      id: task.id,
      title: task.title || 'Untitled task',
      deadline: task.deadline || '-',
      priority: task.priority || 'Medium',
      status: task.status || 'Pending'
    })),
    [tasks]
  )

  const recentRequests = useMemo(
    () => requests.slice(0, 5).map((item) => ({
      id: item.id,
      type: item.type || item.requestType || 'Request',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-',
      status: item.status || 'Pending'
    })),
    [requests]
  )

  const getStatusBadgeType = (status) => {
    const normalized = String(status || '').toLowerCase()
    if (normalized === 'completed' || normalized === 'approved') return 'success'
    if (normalized.includes('progress')) return 'default'
    if (normalized === 'rejected' || normalized === 'blocked' || normalized === 'cancelled') return 'danger'
    return 'warning'
  }

  const taskColumns = [
    {
      key: 'title',
      label: 'Task',
      sortable: true,
      render: (value) => <strong>{value}</strong>
    },
    {
      key: 'deadline',
      label: 'Deadline',
      sortable: true,
      render: (value) => {
        if (!value || value === '-') return '—'
        const parsed = new Date(value)
        if (Number.isNaN(parsed.getTime())) return value
        return (
          <div className="task-deadline-cell">
            <strong>{parsed.toLocaleDateString()}</strong>
            <small>{parsed.toLocaleDateString(undefined, { weekday: 'short' })}</small>
          </div>
        )
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (value) => {
        const normalized = String(value || '').toLowerCase()
        const type = normalized === 'high' ? 'danger' : normalized === 'low' ? 'default' : 'warning'
        return <Badge text={value || 'Medium'} type={type} />
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge text={value || 'Pending'} type={getStatusBadgeType(value)} />
    }
  ]

  const requestColumns = [
    { key: 'type', label: 'Request Type', sortable: true },
    { key: 'createdAt', label: 'Created', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge text={value || 'Pending'} type={getStatusBadgeType(value)} />
    }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Employee Dashboard</h1>
        </div>
        <div className="dash-card">
          <p>Loading dashboard data...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Employee Dashboard</h1>
          <p className="dash-page-subtitle">Welcome back, {employeeName}. Track your work progress, attendance, and requests in one place.</p>
        </div>
      </div>

      {error ? (
        <div className="dash-card task-alert task-alert-error">
          <p>{error}</p>
        </div>
      ) : null}

      <div className="employee-dashboard-snapshot">
        <div className="employee-dashboard-snapshot-item">
          <span>Today</span>
          <strong>{stats.todayStatus}</strong>
        </div>
        <div className="employee-dashboard-snapshot-item">
          <span>Attendance Rate</span>
          <strong>{stats.attendanceRate}%</strong>
        </div>
        <div className="employee-dashboard-snapshot-item">
          <span>Monthly Net</span>
          <strong>${stats.monthlyNet.toLocaleString()}</strong>
        </div>
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Pending Tasks" value={stats.pendingTasks} icon={FiClock} color="orange" />
        <DashboardStatCard title="Completed Tasks" value={stats.completedTasks} icon={FiCheckSquare} color="green" />
        <DashboardStatCard title="Pending Requests" value={stats.pendingRequests} icon={FiClipboard} color="primary" />
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Attendance" value={`${stats.attendanceRate}%`} icon={FiCheckCircle} color="blue" />
        <DashboardStatCard title="Approved Leaves" value={stats.approvedLeaves} icon={FiCalendar} color="green" />
        <DashboardStatCard title="Net Salary" value={`$${stats.monthlyNet.toLocaleString()}`} icon={FiDollarSign} color="orange" />
      </div>

      <div className="dash-card employee-dashboard-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Assigned Tasks Overview</h3>
        </div>
        <DataTable columns={taskColumns} data={recentTasks} searchable={false} pageSize={6} />
      </div>

      <div className="dash-card employee-dashboard-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Recent Request Status</h3>
        </div>
        <DataTable columns={requestColumns} data={recentRequests} searchable={false} pageSize={5} />
      </div>
    </DashboardLayout>
  )
}

export default EmployeeDashboard
