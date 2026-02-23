import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { FiFile, FiFileText } from 'react-icons/fi'
import { getAttendanceReport, getTasksReport, getPerformanceReport } from '../../services/managerService'

function ManagerReportsPage() {
  const [attendanceData, setAttendanceData] = useState([])
  const [taskData, setTaskData] = useState({})
  const [performanceData, setPerformanceData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      const [attendance, tasks, performance] = await Promise.all([
        getAttendanceReport('2026-01-01', '2026-12-31'),
        getTasksReport(),
        getPerformanceReport()
      ])
      
      setAttendanceData(Array.isArray(attendance) ? attendance.slice(0, 10) : [])
      setTaskData(tasks || {})
      setPerformanceData(Array.isArray(performance) ? performance.slice(0, 10) : [])
    } catch (err) {
      console.error('Failed to load reports:', err)
    } finally {
      setLoading(false)
    }
  }

  const onExportExcel = () => {
    alert('Export to Excel feature coming soon')
  }

  const onExportPdf = () => {
    alert('Export to PDF feature coming soon')
  }

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Reports & Analytics</h1>
        </div>
        <div className="dash-card">
          <p>Loading reports...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Reports & Analytics</h1>
          <p className="dash-page-subtitle">Attendance, leave, task completion, performance, and team productivity insights</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-secondary" onClick={onExportExcel}>
            <FiFileText /> Export Excel
          </button>
          <button className="dash-btn dash-btn-primary" onClick={onExportPdf}>
            <FiFile /> Export PDF
          </button>
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Attendance Report</h3></div>
          {attendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="hoursWorked" stroke="#10b981" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p>No attendance data available</p>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Task Completion Report</h3></div>
          <div style={{ padding: '1rem' }}>
            <p>Total Tasks: {taskData.totalTasks || 0}</p>
            <p>Completed: {taskData.completed || 0}</p>
            <p>Pending: {taskData.pending || 0}</p>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Performance Report</h3></div>
        {performanceData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="employeeName" angle={-45} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="score" fill="#06b6d4" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p>No performance data available</p>
        )}
      </div>
    </DashboardLayout>
  )
}

export default ManagerReportsPage
