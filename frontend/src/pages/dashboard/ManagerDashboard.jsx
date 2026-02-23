import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { useNavigate } from 'react-router-dom'
import { FiCalendar, FiUsers, FiClock, FiTrendingUp, FiCheckCircle, FiLogIn, FiLogOut, FiClipboard } from 'react-icons/fi'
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
        <div className="dash-page-header">
          <h1 className="dash-page-title">Manager Dashboard</h1>
        </div>
        <div className="dash-card">
          <p>Loading dashboard...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Manager Dashboard</h1>
          <p className="dash-page-subtitle">Live team performance, approvals, requests, and today attendance controls</p>
        </div>
        <div className="dash-page-actions">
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

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Team Members" value={stats?.totalTeam || team.length} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Present Today" value={`${stats?.presentToday || 0}/${stats?.totalTeam || team.length || 0}`} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Active Tasks" value={stats?.activeTasks || activeTasks} icon={FiClock} color="blue" />
        <DashboardStatCard title="Avg Performance" value={`${stats?.avgPerformanceScore || 0}%`} icon={FiTrendingUp} color="orange" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Today Attendance</h3>
          </div>
          <div className="dash-grid dash-grid-3 manager-dashboard-attendance-grid">
            <div className="dash-summary-card">
              <h4 className="dash-summary-title">Status</h4>
              <p className="dash-summary-value">{todayAttendance?.status || 'Not Checked In'}</p>
              <span className="dash-summary-label">Current state</span>
            </div>
            <div className="dash-summary-card">
              <h4 className="dash-summary-title">Check-In</h4>
              <p className="dash-summary-value">{todayAttendance?.checkIn || '-'}</p>
              <span className="dash-summary-label">Today</span>
            </div>
            <div className="dash-summary-card">
              <h4 className="dash-summary-title">Check-Out</h4>
              <p className="dash-summary-value">{todayAttendance?.checkOut || '-'}</p>
              <span className="dash-summary-label">Today</span>
            </div>
          </div>
          <div className="dash-page-actions manager-dashboard-attendance-actions">
            <button
              className="dash-btn dash-btn-primary"
              onClick={handleCheckIn}
              disabled={attendanceLoading || Boolean(todayAttendance?.checkIn)}
            >
              <FiLogIn /> {todayAttendance?.checkIn ? 'Checked In' : (attendanceLoading ? 'Checking In...' : 'Check In')}
            </button>
            <button
              className="dash-btn dash-btn-secondary"
              onClick={handleCheckOut}
              disabled={attendanceLoading || !todayAttendance?.checkIn || Boolean(todayAttendance?.checkOut)}
            >
              <FiLogOut /> {todayAttendance?.checkOut ? 'Checked Out' : (attendanceLoading ? 'Checking Out...' : 'Check Out')}
            </button>
          </div>
        </div>
        <div className="dash-card">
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
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Recent Tasks</h3>
        </div>
        <DataTable columns={taskColumns} data={recentTasks} searchable={false} pageSize={8} />
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Team Snapshot</h3>
        </div>
        <DataTable columns={teamColumns} data={teamSnapshot} searchable={false} pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default ManagerDashboard
