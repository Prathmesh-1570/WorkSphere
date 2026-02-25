import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { useNavigate } from 'react-router-dom'
import { FiCheckCircle, FiClock, FiCalendar, FiClipboard, FiCheckSquare, FiLogIn, FiLogOut, FiDollarSign } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { getMyTasks } from '../../services/taskService'
import { checkIn, checkOut, getMyAttendance, getTodayAttendance } from '../../services/attendanceService'
import { getMyPayrolls } from '../../services/payrollService'
import { getEmployeeRequests } from '../../services/employeeRequestService'
import { getMyLeaves } from '../../services/leaveService'
import { formatINR } from '../../utils/currency'

function EmployeeDashboard() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  const [loading, setLoading] = useState(true)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [tasks, setTasks] = useState([])
  const [requests, setRequests] = useState([])
  const [attendanceRows, setAttendanceRows] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [leaves, setLeaves] = useState([])
  const [payrolls, setPayrolls] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const toArray = (value) => {
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.data)) return value.data
    if (Array.isArray(value?.content)) return value.content
    return []
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      const [taskRows, attendanceData, todayData, payrollRows, requestResponse, leaveRows] = await Promise.all([
        getMyTasks().catch(() => []),
        getMyAttendance().catch(() => []),
        getTodayAttendance().catch(() => null),
        getMyPayrolls().catch(() => []),
        getEmployeeRequests().catch(() => []),
        getMyLeaves().catch(() => [])
      ])

      setTasks(toArray(taskRows))
      setAttendanceRows(toArray(attendanceData))
      setTodayAttendance(todayData || null)
      setPayrolls(toArray(payrollRows))
      setRequests(toArray(requestResponse))
      setLeaves(toArray(leaveRows))
    } catch (dashboardError) {
      setError(dashboardError?.response?.data?.message || dashboardError?.message || 'Failed to load employee dashboard.')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    try {
      setAttendanceLoading(true)
      setError('')
      await checkIn()
      const attendanceData = await getTodayAttendance().catch(() => null)
      setTodayAttendance(attendanceData)
      setSuccess('Checked in successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to check in')
    } finally {
      setAttendanceLoading(false)
    }
  }

  const handleCheckOut = async () => {
    try {
      setAttendanceLoading(true)
      setError('')
      await checkOut()
      const attendanceData = await getTodayAttendance().catch(() => null)
      setTodayAttendance(attendanceData)
      setSuccess('Checked out successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to check out')
    } finally {
      setAttendanceLoading(false)
    }
  }

  const employeeName = auth?.user?.name || auth?.user?.email || 'Employee'
  const employeeEmail = auth?.user?.email || 'No email available'
  const employeeDepartment = auth?.user?.department || auth?.user?.departmentId || 'Operations'
  const employeeRole = auth?.user?.role || 'EMPLOYEE'
  const employeeProfileImage = useMemo(() => {
    const user = auth?.user || {}
    const direct = user.profileImage || user.avatarUrl || user.photoUrl || ''
    if (direct) return direct

    const employeePhotoKey = `worksphere_employee_profile_photo_${user.id || user.email || 'employee'}`
    try {
      return localStorage.getItem(employeePhotoKey) || ''
    } catch {
      return ''
    }
  }, [auth?.user])

  const getInitials = (name) => {
    const chunks = String(name || '').trim().split(/\s+/).filter(Boolean)
    if (chunks.length === 0) return 'E'
    if (chunks.length === 1) return chunks[0].slice(0, 1).toUpperCase()
    return `${chunks[0].slice(0, 1)}${chunks[1].slice(0, 1)}`.toUpperCase()
  }

  const formatAttendanceTime = (timeValue) => {
    if (!timeValue) return '—'
    const raw = String(timeValue)

    const formatToHHmm = (hours, minutes) => {
      const hh = String(hours).padStart(2, '0')
      const mm = String(minutes).padStart(2, '0')
      return `${hh}:${mm}`
    }

    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(raw)) {
      const [hours, minutes] = raw.split(':')
      return formatToHHmm(hours, minutes)
    }

    const timeMatch = raw.match(/(\d{1,2}):(\d{2})/)
    if (timeMatch) {
      return formatToHHmm(timeMatch[1], timeMatch[2])
    }

    const parsed = new Date(timeValue)
    if (Number.isNaN(parsed.getTime())) return '—'
    return formatToHHmm(parsed.getHours(), parsed.getMinutes())
  }

  const stats = useMemo(() => {
    const totalAttendance = attendanceRows.length
    const presentCount = attendanceRows.filter((row) => !!row?.checkIn).length
    const attendanceRate = totalAttendance ? Math.round((presentCount / totalAttendance) * 100) : 0
    const pendingTasks = tasks.filter((task) => String(task.status || '').toLowerCase() !== 'completed').length
    const completedTasks = tasks.filter((task) => String(task.status || '').toLowerCase() === 'completed').length
    const pendingRequests = requests.filter((item) => String(item.status || '').toLowerCase() === 'pending').length
    const latestPayroll = payrolls[0]
    const monthlyNet = Number(latestPayroll?.netSalary || 0)
    const monthlyLeaveDeduction = Number(latestPayroll?.leaveDeduction || 0)
    const payrollMonth = latestPayroll?.month || '-'
    const payrollStatus = latestPayroll?.status || 'Projected'
    const approvedLeaves = leaves.filter((item) => String(item.status || '').toLowerCase() === 'approved').length

    return {
      attendanceRate,
      pendingTasks,
      completedTasks,
      pendingRequests,
      approvedLeaves,
      monthlyNet,
      monthlyLeaveDeduction,
      payrollMonth,
      payrollStatus,
      todayStatus: todayAttendance?.checkIn ? 'Present' : 'Not marked',
      totalTasks: tasks.length
    }
  }, [attendanceRows, leaves, payrolls, requests, tasks, todayAttendance])

  const hasCheckedIn = Boolean(todayAttendance?.checkIn)
  const hasCheckedOut = Boolean(todayAttendance?.checkOut)
  const canCheckOut = hasCheckedIn && !hasCheckedOut
  const attendanceActionText = hasCheckedOut
    ? 'Checked Out'
    : canCheckOut
      ? (attendanceLoading ? 'Checking Out...' : 'Check Out')
      : (attendanceLoading ? 'Checking In...' : 'Check In')
  const AttendanceActionIcon = canCheckOut ? FiLogOut : FiLogIn
  const attendanceActionTime = hasCheckedOut
    ? formatAttendanceTime(todayAttendance?.checkOut)
    : hasCheckedIn
      ? formatAttendanceTime(todayAttendance?.checkIn)
      : 'Not available'
  const attendanceStatusText = hasCheckedOut
    ? 'Checked Out'
    : hasCheckedIn
      ? 'Checked In'
      : 'Not Checked In'

  const handleAttendanceToggle = async () => {
    if (hasCheckedOut || attendanceLoading) return
    if (canCheckOut) {
      await handleCheckOut()
      return
    }
    await handleCheckIn()
  }

  const recentTasks = useMemo(
    () => tasks.slice(0, 8).map((task) => ({
      id: task.id,
      title: task.title || 'Untitled task',
      deadline: task.deadline || '-',
      priority: task.priority || 'Medium',
      status: task.status || 'Pending'
    })),
    [tasks]
  )

  const recentRequests = useMemo(
    () => requests.slice(0, 8).map((item) => ({
      id: item.id,
      type: item.type || item.requestType || 'Request',
      subject: item.subject || item.description || '—',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-',
      status: item.status || 'Pending'
    })),
    [requests]
  )

  const taskColumns = [
    { key: 'title', label: 'Task', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'priority', label: 'Priority', sortable: true },
    { key: 'deadline', label: 'Deadline', sortable: true }
  ]

  const requestColumns = [
    { key: 'type', label: 'Request Type', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'createdAt', label: 'Created', sortable: true }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-card">
          <p>Loading dashboard...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-card manager-dashboard-profile-card manager-dashboard-profile-card-long">
        <div className="manager-dashboard-profile-top">
          {employeeProfileImage ? (
            <img src={employeeProfileImage} alt="Employee profile" className="manager-dashboard-avatar manager-dashboard-avatar-image" />
          ) : (
            <div className="manager-dashboard-avatar">{getInitials(employeeName)}</div>
          )}
          <div className="manager-dashboard-profile-meta">
            <h3>{employeeName}</h3>
            <p>{employeeEmail}</p>
            <span>{employeeDepartment} • {employeeRole}</span>
          </div>
          <div className="dash-page-actions manager-dashboard-quick-actions">
            <button className="dash-btn dash-btn-secondary" onClick={() => navigate('/dash/employee/tasks')}>
              <FiCheckSquare /> Tasks
            </button>
            <button className="dash-btn dash-btn-secondary" onClick={() => navigate('/dash/employee/requests')}>
              <FiClipboard /> Requests
            </button>
            <button className="dash-btn dash-btn-primary" onClick={() => navigate('/dash/employee/leave')}>
              <FiCalendar /> Leave
            </button>
          </div>
        </div>
        <div className="manager-dashboard-profile-stats">
          <div className="manager-dashboard-profile-stat">
            <span>Status</span>
            <strong>{attendanceStatusText}</strong>
          </div>
          <div className="manager-dashboard-profile-stat">
            <span>Timestamp</span>
            <strong>{attendanceActionTime}</strong>
          </div>
          <div className="manager-dashboard-profile-stat">
            <span>Pending Requests</span>
            <strong>{stats.pendingRequests}</strong>
          </div>
        </div>
        <div className="manager-dashboard-attendance-area">
          <button
            className={`dash-btn manager-dashboard-attendance-toggle ${canCheckOut ? 'is-checkout' : 'is-checkin'}`}
            onClick={handleAttendanceToggle}
            disabled={attendanceLoading || hasCheckedOut}
          >
            <AttendanceActionIcon /> {attendanceActionText}
          </button>
          <span className="manager-dashboard-attendance-note">Last action time: {attendanceActionTime}</span>
          <span className="manager-dashboard-attendance-note">Date-wise attendance is available in Attendance module.</span>
        </div>
      </div>

      <div className="dash-card manager-dashboard-section-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Pending Actions</h3>
        </div>
        <div className="manager-dashboard-list">
          <div className="manager-dashboard-list-item">
            <span>Pending Tasks</span>
            <strong>{stats.pendingTasks}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Pending Requests</span>
            <strong>{stats.pendingRequests}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Approved Leaves</span>
            <strong>{stats.approvedLeaves}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Attendance Rate</span>
            <strong>{stats.attendanceRate}%</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="dash-card dash-feedback-card dash-feedback-error">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card dash-feedback-card manager-dashboard-success">
          <p>{success}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-4 manager-dashboard-stat-grid">
        <DashboardStatCard title="Pending Tasks" value={stats.pendingTasks} icon={FiClock} color="orange" />
        <DashboardStatCard title="Completed Tasks" value={stats.completedTasks} icon={FiCheckSquare} color="green" />
        <DashboardStatCard title="Pending Requests" value={stats.pendingRequests} icon={FiClipboard} color="primary" />
        <DashboardStatCard title="Attendance" value={`${stats.attendanceRate}%`} icon={FiCheckCircle} color="blue" />
      </div>

      <div className="dash-grid dash-grid-3 manager-dashboard-stat-grid">
        <DashboardStatCard title={`Payroll (${stats.payrollMonth})`} value={formatINR(stats.monthlyNet)} icon={FiDollarSign} color="green" />
        <DashboardStatCard title="Payroll Status" value={stats.payrollStatus} icon={FiCalendar} color="primary" />
        <DashboardStatCard title="Leave Deductions" value={formatINR(stats.monthlyLeaveDeduction)} icon={FiDollarSign} color="orange" />
      </div>

      <div className="dash-grid dash-grid-2 manager-dashboard-content-grid">
        <div className="dash-card manager-dashboard-section-card manager-dashboard-table-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Recent Tasks</h3>
          </div>
          <DataTable columns={taskColumns} data={recentTasks} searchable={false} pageSize={8} />
        </div>

        <div className="dash-card manager-dashboard-section-card manager-dashboard-table-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Request Status</h3>
          </div>
          <DataTable columns={requestColumns} data={recentRequests} searchable={false} pageSize={8} />
        </div>
      </div>
    </DashboardLayout>
  )
}

export default EmployeeDashboard
