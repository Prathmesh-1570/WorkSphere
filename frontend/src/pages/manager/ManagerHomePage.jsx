import { useEffect, useState, useMemo } from 'react'
import { FiUsers, FiCheckCircle, FiClock, FiCheckSquare, FiCalendar, FiTrendingUp, FiBell } from 'react-icons/fi'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { getDashboardStats, getManagerTeam, getPendingLeaves, getManagerTasks } from '../../services/managerService'
import { formatINR } from '../../utils/currency'

function ManagerHomePage() {
  const [stats, setStats] = useState(null)
  const [team, setTeam] = useState([])
  const [pendingLeaves, setPendingLeaves] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [statsData, teamData, leavesData, tasksData] = await Promise.all([
        getDashboardStats(),
        getManagerTeam(),
        getPendingLeaves(),
        getManagerTasks()
      ])
      
      setStats(statsData)
      setTeam(teamData)
      setPendingLeaves(leavesData)
      setTasks(tasksData)
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const pendingTasksCount = tasks.filter(t => ['Pending', 'In Progress'].includes(t.status)).length
  const avgPerformance = stats?.avgPerformanceScore || 0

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
          <p className="dash-page-subtitle">Manager overview screen with team operations, approvals, and performance</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Total Team Members" value={stats?.totalTeam || 0} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Present Today" value={`${stats?.presentToday || 0}/${stats?.totalTeam || 0}`} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Pending Leave Approvals" value={pendingLeaves.length} icon={FiClock} color="orange" />
        <DashboardStatCard title="Active Tasks" value={pendingTasksCount} icon={FiCheckSquare} color="blue" />
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Leave Requests Pending" value={pendingLeaves.length} icon={FiCalendar} color="orange" />
        <DashboardStatCard title="Avg Team Performance" value={`${avgPerformance}%`} icon={FiTrendingUp} color="green" />
        <DashboardStatCard title="Total Tasks" value={tasks.length} icon={FiBell} color="primary" />
      </div>

      <div className="dash-grid dash-grid-2">
        <DashboardStatCard
          title={`Team Payroll (${stats?.payrollMonth || 'This Month'})`}
          value={formatINR(Number(stats?.teamPayrollThisMonth || 0))}
          icon={FiTrendingUp}
          color="blue"
        />
        <DashboardStatCard
          title="Payroll Pending"
          value={Number(stats?.payrollPendingCount || 0)}
          icon={FiClock}
          color="orange"
        />
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard
          title="Payroll Run Status"
          value={stats?.payrollRunStatus || 'Projected'}
          icon={FiCheckCircle}
          color="green"
        />
        <DashboardStatCard
          title="Team Attendance Days"
          value={Number(stats?.teamAttendanceDays || 0)}
          icon={FiUsers}
          color="primary"
        />
        <DashboardStatCard
          title="Leave Deductions"
          value={formatINR(Number(stats?.teamLeaveDeductions || 0))}
          icon={FiTrendingUp}
          color="orange"
        />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Recent Team Activity</h3></div>
          <div style={{ padding: '1rem' }}>
            <p style={{ color: '#64748b' }}>Team overview and recent activities appear here</p>
            <ul style={{ marginTop: '1rem', listStyle: 'none', padding: 0 }}>
              {team.slice(0, 5).map(member => (
                <li key={member.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #e2e8f0' }}>
                  <strong>{member.name}</strong> - {member.attendanceToday || 'No attendance'}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Pending Actions</h3></div>
          <div style={{ padding: '1rem' }}>
            {pendingLeaves.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {pendingLeaves.slice(0, 5).map(leave => (
                  <li key={leave.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #e2e8f0' }}>
                    <strong>{leave.employeeName}</strong> - {leave.type} ({leave.days} days)
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#64748b' }}>No pending leave requests</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerHomePage
