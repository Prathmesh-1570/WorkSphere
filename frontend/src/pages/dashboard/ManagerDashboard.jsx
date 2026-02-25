import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { useNavigate } from 'react-router-dom'
import { FiCalendar, FiUsers, FiClock, FiTrendingUp, FiCheckCircle, FiLogIn, FiLogOut, FiClipboard } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import {
  getDashboardStats,
  getManagerTeam,
  getPendingLeaves,
  getManagerTasks,
  getManagerRequests
} from '../../services/managerService'
import { checkIn, checkOut, getTodayAttendance } from '../../services/attendanceService'

function ManagerDashboard() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  const [loading, setLoading] = useState(true)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [stats, setStats] = useState(null)
  const [team, setTeam] = useState([])
  const [pendingLeaves, setPendingLeaves] = useState([])
  const [tasks, setTasks] = useState([])
  const [requests, setRequests] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError(null)

      const [
        statsData,
        teamData,
        leavesData,
        tasksData,
        requestsData,
        attendanceData
      ] = await Promise.all([
        getDashboardStats().catch(() => null),
        getManagerTeam().catch(() => []),
        getPendingLeaves().catch(() => []),
        getManagerTasks().catch(() => []),
        getManagerRequests().catch(() => []),
        getTodayAttendance().catch(() => null)
      ])

      setStats(statsData)
      setTeam(Array.isArray(teamData) ? teamData : [])
      setPendingLeaves(Array.isArray(leavesData) ? leavesData : [])
      setTasks(Array.isArray(tasksData) ? tasksData : [])
      setRequests(Array.isArray(requestsData) ? requestsData : [])
      setTodayAttendance(attendanceData)
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load manager dashboard.')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    try {
      setAttendanceLoading(true)
      setError(null)
      await checkIn()
      const attendanceData = await getTodayAttendance().catch(() => null)
      setTodayAttendance(attendanceData)
      setSuccess('Checked in successfully.')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to check in')
    } finally {
      setAttendanceLoading(false)
    }
  }

  const handleCheckOut = async () => {
    try {
      setAttendanceLoading(true)
      setError(null)
      await checkOut()
      const attendanceData = await getTodayAttendance().catch(() => null)
      setTodayAttendance(attendanceData)
      setSuccess('Checked out successfully.')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to check out')
    } finally {
      setAttendanceLoading(false)
    }
  }

  const activeTasks = useMemo(
    () => tasks.filter((item) => !['completed', 'done'].includes(String(item?.status || '').toLowerCase())).length,
    [tasks]
  )

  const pendingRequestCount = useMemo(
    () => requests.filter((item) => ['pending', 'forwarded'].includes(String(item?.status || '').toLowerCase())).length,
    [requests]
  )

  const managerName = auth?.user?.name || 'Manager'
  const managerEmail = auth?.user?.email || 'No email available'
  const managerDepartment = auth?.user?.department || auth?.user?.departmentId || 'Operations'
  const managerRole = auth?.user?.role || 'MANAGER'
  const managerProfileImage = useMemo(() => {
    const user = auth?.user || {}
    const direct = user.profileImage || user.avatarUrl || user.photoUrl || ''
    if (direct) return direct

    const managerPhotoKey = `worksphere_manager_profile_photo_${user.id || user.email || 'manager'}`
    try {
      return localStorage.getItem(managerPhotoKey) || ''
    } catch {
      return ''
    }
  }, [auth?.user])

  const getInitials = (name) => {
    const chunks = String(name || '').trim().split(/\s+/).filter(Boolean)
    if (chunks.length === 0) return 'M'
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

  const hasCheckedIn = Boolean(todayAttendance?.checkIn)
  const hasCheckedOut = Boolean(todayAttendance?.checkOut)
  const canCheckOut = hasCheckedIn && !hasCheckedOut

  const attendanceActionText = hasCheckedOut
    ? 'Checked Out'
    : canCheckOut
      ? (attendanceLoading ? 'Checking Out...' : 'Check Out')
      : (attendanceLoading ? 'Checking In...' : 'Check In')

  const attendanceActionIcon = canCheckOut ? FiLogOut : FiLogIn
  const AttendanceActionIcon = attendanceActionIcon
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
    () => tasks.slice(0, 8).map((item) => ({
      id: item.id,
      title: item.title || item.task || 'Task',
      assignee: item.employeeName || item.employee || item.userName || '—',
      status: item.status || 'Pending',
      deadline: item.deadline || item.dueDate || '—'
    })),
    [tasks]
  )

  const teamSnapshot = useMemo(
    () => team.slice(0, 8).map((item) => ({
      id: item.id,
      name: item.name || 'Unknown',
      department: item.departmentName || item.department || '—',
      attendance: item.attendanceToday || 'No attendance',
      role: item.roleId || item.role || 'EMPLOYEE'
    })),
    [team]
  )

  const taskColumns = [
    { key: 'title', label: 'Task', sortable: true },
    { key: 'assignee', label: 'Assigned To', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'deadline', label: 'Deadline', sortable: true }
  ]

  const teamColumns = [
    { key: 'name', label: 'Team Member', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'attendance', label: 'Today', sortable: true },
    { key: 'role', label: 'Role', sortable: true }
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
          {managerProfileImage ? (
            <img src={managerProfileImage} alt="Manager profile" className="manager-dashboard-avatar manager-dashboard-avatar-image" />
          ) : (
            <div className="manager-dashboard-avatar">{getInitials(managerName)}</div>
          )}
          <div className="manager-dashboard-profile-meta">
            <h3>{managerName}</h3>
            <p>{managerEmail}</p>
            <span>{managerDepartment} • {managerRole}</span>
          </div>
          <div className="dash-page-actions manager-dashboard-quick-actions">
            <button className="dash-btn dash-btn-secondary" onClick={() => navigate('/dash/manager/team')}>
              <FiUsers /> Team
            </button>
            <button className="dash-btn dash-btn-secondary" onClick={() => navigate('/dash/manager/leave')}>
              <FiCalendar /> Leave Queue
            </button>
            <button className="dash-btn dash-btn-primary" onClick={() => navigate('/dash/manager/tasks')}>
              <FiClipboard /> Tasks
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
            <span>Pending Leaves</span>
            <strong>{pendingLeaves.length}</strong>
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
        </div>
      </div>

      <div className="dash-card manager-dashboard-section-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Pending Actions</h3>
        </div>
        <div className="manager-dashboard-list">
          <div className="manager-dashboard-list-item">
            <span>Pending Leave Approvals</span>
            <strong>{pendingLeaves.length}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Pending Requests</span>
            <strong>{pendingRequestCount}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="manager-dashboard-list-item">
            <span>Open Tasks</span>
            <strong>{activeTasks}</strong>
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
        <DashboardStatCard title="Team Members" value={stats?.totalTeam || team.length} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Present Today" value={`${stats?.presentToday || 0}/${stats?.totalTeam || team.length || 0}`} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Active Tasks" value={stats?.activeTasks || activeTasks} icon={FiClock} color="blue" />
        <DashboardStatCard title="Avg Performance" value={`${stats?.avgPerformanceScore || 0}%`} icon={FiTrendingUp} color="orange" />
      </div>

      <div className="dash-grid dash-grid-2 manager-dashboard-content-grid">
        <div className="dash-card manager-dashboard-section-card manager-dashboard-table-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Team Snapshot</h3>
          </div>
          <DataTable columns={teamColumns} data={teamSnapshot} searchable={false} pageSize={8} />
        </div>

        <div className="dash-card manager-dashboard-section-card manager-dashboard-table-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Recent Tasks</h3>
          </div>
          <DataTable columns={taskColumns} data={recentTasks} searchable={false} pageSize={8} />
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerDashboard
