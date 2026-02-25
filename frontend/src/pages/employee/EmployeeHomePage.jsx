import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiUser, FiCheckCircle, FiPercent, FiDollarSign, FiFileText, FiCheckSquare } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { getMyAttendance, getTodayAttendance } from '../../services/attendanceService'
import { getMyPayrolls } from '../../services/payrollService'
import { getMyTasks } from '../../services/taskService'
import { getEmployeeRequests } from '../../services/employeeRequestService'
import { useApp } from '../../hooks/useApp'
import { formatINR } from '../../utils/currency'

function EmployeeHomePage() {
  const { auth } = useAuth()
  const { notifications } = useApp()
  const [attendanceSummary, setAttendanceSummary] = useState({ todayStatus: '-', monthlyPercentage: 0 })
  const [payrollSnapshot, setPayrollSnapshot] = useState({ monthlyNet: 0 })
  const [requestHistory, setRequestHistory] = useState([])
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [attendanceRows, todayAttendance, payrollRows, taskRows, requestRows] = await Promise.all([
          getMyAttendance(),
          getTodayAttendance(),
          getMyPayrolls(),
          getMyTasks(),
          getEmployeeRequests()
        ])

        const totalAttendance = (attendanceRows || []).length
        const presentAttendance = (attendanceRows || []).filter((row) => row.checkIn).length
        const monthlyPercentage = totalAttendance ? Math.round((presentAttendance / totalAttendance) * 100) : 0

        setAttendanceSummary({
          todayStatus: todayAttendance?.checkIn ? 'Present' : 'Not Marked',
          monthlyPercentage
        })

        const latestPayroll = (payrollRows || [])[0]
        setPayrollSnapshot({ monthlyNet: Number(latestPayroll?.netSalary || 0) })

        setTasks((taskRows || []).map((item) => ({
          id: item.id,
          title: item.title || '-',
          status: item.status || 'PENDING'
        })))

        const requestsData = requestRows?.data || []
        setRequestHistory(
          requestsData.map((item) => ({
            id: item.id,
            type: item.type || item.title || '-',
            createdAt: item.createdAt || '',
            status: item.status || 'PENDING'
          }))
        )
      } catch {
        setAttendanceSummary({ todayStatus: '-', monthlyPercentage: 0 })
        setPayrollSnapshot({ monthlyNet: 0 })
        setRequestHistory([])
        setTasks([])
      }
    }

    loadHomeData()
  }, [])

  const employeeProfile = useMemo(
    () => ({ name: auth?.user?.name || auth?.user?.email || 'Employee' }),
    [auth?.user?.email, auth?.user?.name]
  )

  const announcements = useMemo(
    () =>
      (notifications || []).map((item) => ({
        id: item.id,
        title: item.message,
        category: item.type || 'Info',
        date: item.date || ''
      })),
    [notifications]
  )

  const announcementColumns = [
    { key: 'title', label: 'Announcement', sortable: false },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'date', label: 'Date', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Dashboard Home</h1>
          <p className="dash-page-subtitle">Employee profile summary, attendance, salary and work overview</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Employee" value={employeeProfile.name} icon={FiUser} color="primary" />
        <DashboardStatCard title="Attendance Today" value={attendanceSummary.todayStatus} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Monthly Attendance" value={`${attendanceSummary.monthlyPercentage}%`} icon={FiPercent} color="blue" />
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Salary Snapshot" value={formatINR(payrollSnapshot.monthlyNet)} icon={FiDollarSign} color="orange" />
        <DashboardStatCard title="Pending Requests" value={requestHistory.filter((item) => String(item.status).toLowerCase() === 'pending').length} icon={FiFileText} color="primary" />
        <DashboardStatCard title="Assigned Tasks" value={tasks.length} icon={FiCheckSquare} color="green" />
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Company Announcements</h3></div>
        <DataTable columns={announcementColumns} data={announcements} searchable={false} pageSize={5} />
      </div>
    </DashboardLayout>
  )
}

export default EmployeeHomePage
