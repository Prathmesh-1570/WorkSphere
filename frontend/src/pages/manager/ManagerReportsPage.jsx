import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { FiActivity, FiCheckCircle, FiClock, FiFile, FiFileText, FiTrendingUp, FiUsers } from 'react-icons/fi'
import { getAttendanceReport, getTasksReport, getPerformanceReport } from '../../services/managerService'
import { exportCsvReport, exportPdfReport } from '../../services/reportService'

const formatPercent = (value) => `${Number.isFinite(value) ? value.toFixed(1) : '0.0'}%`

const normalizeAttendanceRows = (rows) => {
  if (!Array.isArray(rows)) return []
  return rows.map((row) => {
    const date = row.date || row.attendanceDate || '-'
    const late = Boolean(row.late)
    const hasCheckIn = Boolean(row.checkIn)
    return {
      date,
      employeeId: row.employeeId || row.userId || row.employee || '-',
      checkIn: row.checkIn || '-',
      checkOut: row.checkOut || '-',
      late,
      status: hasCheckIn ? (late ? 'Late' : 'Present') : 'Absent'
    }
  })
}

const normalizeTaskRows = (summaryMap) => {
  if (!summaryMap || typeof summaryMap !== 'object') return []
  return Object.entries(summaryMap).map(([status, count]) => ({
    status,
    count: Number(count) || 0
  }))
}

const normalizePerformanceRows = (rows) => {
  if (!Array.isArray(rows)) return []
  return rows.map((row) => ({
    employeeId: row.employeeId || row.employee || '-',
    period: row.period || '-',
    score: Number(row.score) || 0,
    reviewerId: row.reviewerId || '-'
  }))
}

function ManagerReportsPage() {
  const [attendanceRows, setAttendanceRows] = useState([])
  const [attendanceSummary, setAttendanceSummary] = useState({ present: 0, absent: 0, late: 0 })
  const [taskRows, setTaskRows] = useState([])
  const [performanceRows, setPerformanceRows] = useState([])
  const [performanceSummary, setPerformanceSummary] = useState({ averageScore: 0, reviews: 0 })
  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      setFeedback({ type: '', message: '' })
      const [attendance, tasks, performance] = await Promise.all([
        getAttendanceReport('2026-01-01', '2026-12-31'),
        getTasksReport(),
        getPerformanceReport()
      ])

      const attendanceRecords = normalizeAttendanceRows(attendance?.records || attendance)
      const attendanceStats = attendance?.summary || { present: 0, absent: 0, late: 0 }
      const tasksSummary = tasks?.summary || tasks || {}
      const performanceRecords = normalizePerformanceRows(performance?.records || performance)
      const performanceStats = performance?.summary || {
        averageScore: performanceRecords.length
          ? performanceRecords.reduce((sum, row) => sum + row.score, 0) / performanceRecords.length
          : 0,
        reviews: performanceRecords.length
      }

      setAttendanceRows(attendanceRecords)
      setAttendanceSummary({
        present: Number(attendanceStats.present) || 0,
        absent: Number(attendanceStats.absent) || 0,
        late: Number(attendanceStats.late) || 0
      })
      setTaskRows(normalizeTaskRows(tasksSummary))
      setPerformanceRows(performanceRecords)
      setPerformanceSummary({
        averageScore: Number(performanceStats.averageScore) || 0,
        reviews: Number(performanceStats.reviews) || performanceRecords.length
      })
    } catch (err) {
      console.error('Failed to load reports:', err)
      setAttendanceRows([])
      setAttendanceSummary({ present: 0, absent: 0, late: 0 })
      setTaskRows([])
      setPerformanceRows([])
      setPerformanceSummary({ averageScore: 0, reviews: 0 })
      setFeedback({ type: 'error', message: err?.response?.data?.message || err?.message || 'Unable to load manager reports.' })
    } finally {
      setLoading(false)
    }
  }

  const attendanceTrend = useMemo(() => {
    const grouped = attendanceRows.reduce((acc, row) => {
      if (!acc[row.date]) {
        acc[row.date] = { date: row.date, present: 0, late: 0 }
      }
      if (row.status === 'Present') acc[row.date].present += 1
      if (row.status === 'Late') acc[row.date].late += 1
      return acc
    }, {})

    return Object.values(grouped).slice(-14)
  }, [attendanceRows])

  const taskStatusData = useMemo(() => {
    return taskRows.map((row) => ({ name: row.status, value: row.count }))
  }, [taskRows])

  const topPerformance = useMemo(() => {
    return [...performanceRows]
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((row) => ({
        employee: row.employeeId,
        score: row.score
      }))
  }, [performanceRows])

  const totals = useMemo(() => {
    const totalTasks = taskRows.reduce((sum, row) => sum + row.count, 0)
    const completedTasks = taskRows
      .filter((row) => String(row.status).toLowerCase().includes('complete') || String(row.status).toLowerCase().includes('done'))
      .reduce((sum, row) => sum + row.count, 0)
    const totalAttendance = attendanceSummary.present + attendanceSummary.absent
    const attendanceRate = totalAttendance > 0 ? (attendanceSummary.present / totalAttendance) * 100 : 0
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

    return {
      totalTasks,
      completedTasks,
      attendanceRate,
      completionRate
    }
  }, [taskRows, attendanceSummary])

  const exportSections = useMemo(() => {
    return {
      Summary: [
        { metric: 'Attendance Present', value: attendanceSummary.present },
        { metric: 'Attendance Absent', value: attendanceSummary.absent },
        { metric: 'Late Entries', value: attendanceSummary.late },
        { metric: 'Attendance Rate', value: formatPercent(totals.attendanceRate) },
        { metric: 'Total Tasks', value: totals.totalTasks },
        { metric: 'Completed Tasks', value: totals.completedTasks },
        { metric: 'Task Completion Rate', value: formatPercent(totals.completionRate) },
        { metric: 'Average Performance Score', value: performanceSummary.averageScore.toFixed(2) },
        { metric: 'Performance Reviews', value: performanceSummary.reviews }
      ],
      Attendance: attendanceRows,
      Tasks: taskRows,
      Performance: performanceRows
    }
  }, [attendanceRows, attendanceSummary, performanceRows, performanceSummary, taskRows, totals])

  const onExportExcel = async () => {
    try {
      setExporting(true)
      await exportCsvReport(exportSections, 'manager-reports.xlsx')
      setFeedback({ type: 'success', message: 'Excel report exported successfully.' })
    } catch (error) {
      setFeedback({ type: 'error', message: error?.message || 'Failed to export Excel report.' })
    } finally {
      setExporting(false)
    }
  }

  const onExportPdf = async () => {
    try {
      setExporting(true)
      await exportPdfReport([], 'manager-reports.pdf', 'Manager Reports & Analytics', {
        sections: [
          { heading: 'Summary', rows: exportSections.Summary },
          { heading: 'Attendance', rows: exportSections.Attendance },
          { heading: 'Tasks', rows: exportSections.Tasks },
          { heading: 'Performance', rows: exportSections.Performance }
        ]
      })
      setFeedback({ type: 'success', message: 'PDF report exported successfully.' })
    } catch (error) {
      setFeedback({ type: 'error', message: error?.message || 'Failed to export PDF report.' })
    } finally {
      setExporting(false)
    }
  }

  const PIE_COLORS = ['var(--dash-success)', 'var(--dash-warning)', 'var(--dash-danger)', 'var(--dash-info)', 'var(--dash-primary)']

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
          <p className="dash-page-subtitle">Accurate team intelligence with export-ready attendance, task, and performance reporting</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-secondary" onClick={onExportExcel} disabled={exporting || loading}>
            <FiFileText /> Export Excel
          </button>
          <button className="dash-btn dash-btn-primary" onClick={onExportPdf} disabled={exporting || loading}>
            <FiFile /> Export PDF
          </button>
        </div>
      </div>

      {feedback.message ? (
        <div className={`dash-card dash-feedback-card ${feedback.type === 'error' ? 'dash-feedback-error' : 'manager-dashboard-success'}`}>
          <p>{feedback.message}</p>
        </div>
      ) : null}

      <div className="dash-grid dash-grid-4 manager-reports-kpi-grid">
        <div className="dash-stat-card manager-reports-kpi-card">
          <p className="manager-reports-kpi-label"><FiUsers /> Attendance Rate</p>
          <p className="manager-reports-kpi-value">{formatPercent(totals.attendanceRate)}</p>
        </div>
        <div className="dash-stat-card manager-reports-kpi-card">
          <p className="manager-reports-kpi-label"><FiCheckCircle /> Task Completion</p>
          <p className="manager-reports-kpi-value">{formatPercent(totals.completionRate)}</p>
        </div>
        <div className="dash-stat-card manager-reports-kpi-card">
          <p className="manager-reports-kpi-label"><FiTrendingUp /> Avg Performance</p>
          <p className="manager-reports-kpi-value">{performanceSummary.averageScore.toFixed(2)}</p>
        </div>
        <div className="dash-stat-card manager-reports-kpi-card">
          <p className="manager-reports-kpi-label"><FiClock /> Late Entries</p>
          <p className="manager-reports-kpi-value">{attendanceSummary.late}</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Attendance Trend (Last 14 records)</h3></div>
          {attendanceTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="present" fill="var(--dash-success)" name="Present" radius={[6, 6, 0, 0]} />
                <Bar dataKey="late" fill="var(--dash-warning)" name="Late" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="dash-empty-state">No attendance data available</p>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Task Status Distribution</h3></div>
          {taskStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={taskStatusData} dataKey="value" nameKey="name" outerRadius={92} label>
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="dash-empty-state">No task report data available</p>
          )}
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Top Performance Scores</h3></div>
        {topPerformance.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="employee" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="score" fill="var(--dash-secondary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="dash-empty-state">No performance data available</p>
        )}
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Attendance Summary</h3></div>
          <div className="manager-reports-summary-list">
            <div className="manager-reports-summary-row"><span><FiActivity /> Present</span><strong>{attendanceSummary.present}</strong></div>
            <div className="manager-reports-summary-row"><span><FiClock /> Late</span><strong>{attendanceSummary.late}</strong></div>
            <div className="manager-reports-summary-row"><span><FiUsers /> Absent</span><strong>{attendanceSummary.absent}</strong></div>
          </div>
        </div>
        <div className="dash-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Performance Summary</h3></div>
          <div className="manager-reports-summary-list">
            <div className="manager-reports-summary-row"><span><FiTrendingUp /> Average Score</span><strong>{performanceSummary.averageScore.toFixed(2)}</strong></div>
            <div className="manager-reports-summary-row"><span><FiCheckCircle /> Reviews</span><strong>{performanceSummary.reviews}</strong></div>
            <div className="manager-reports-summary-row"><span><FiFileText /> Tasks Tracked</span><strong>{totals.totalTasks}</strong></div>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Latest Performance Reviews</h3></div>
        {performanceRows.length > 0 ? (
          <div className="manager-reports-table-wrap">
            <table className="manager-reports-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Period</th>
                  <th>Score</th>
                  <th>Reviewer</th>
                </tr>
              </thead>
              <tbody>
                {performanceRows.slice(0, 8).map((row, index) => (
                  <tr key={`${row.employeeId}-${row.period}-${index}`}>
                    <td>{row.employeeId}</td>
                    <td>{row.period}</td>
                    <td>{row.score}</td>
                    <td>{row.reviewerId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="dash-empty-state">No review data available</p>
        )}
      </div>
    </DashboardLayout>
  )
}

export default ManagerReportsPage
