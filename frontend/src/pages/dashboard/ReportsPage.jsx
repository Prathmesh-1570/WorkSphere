import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import FiltersBar from '../../components/dashboard/FiltersBar'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { FiBarChart2, FiTrendingUp, FiDownload } from 'react-icons/fi'
import { useApp } from '../../hooks/useApp'
import { getAdminManagers, getAttendanceReport } from '../../services/adminService'
import { exportCsvReport, exportPdfReport } from '../../services/reportService'
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function ReportsPage() {
  const [activeTab, setActiveTab] = useState('productivity')
  const { employees, departments, requests } = useApp()
  const [attendanceData, setAttendanceData] = useState([])
  const [managers, setManagers] = useState([])

  const performanceData = useMemo(() => {
    const grouped = requests.reduce((acc, item) => {
      const rawDate = item.createdAt || item.requestDate || item.date
      const date = rawDate ? new Date(rawDate) : null
      const key = date && !Number.isNaN(date.getTime())
        ? date.toLocaleString('en-US', { month: 'short' })
        : 'Current'

      if (!acc[key]) {
        acc[key] = { month: key, total: 0, completed: 0, approved: 0 }
      }

      acc[key].total += 1
      const status = String(item.status || '').toLowerCase()
      if (status.includes('complete')) acc[key].completed += 1
      if (status.includes('approve')) acc[key].approved += 1
      return acc
    }, {})

    return Object.values(grouped).map((entry) => ({
      month: entry.month,
      productivity: entry.total ? Math.round((entry.completed / entry.total) * 100) : 0,
      efficiency: entry.total ? Math.round((entry.approved / entry.total) * 100) : 0,
      quality: entry.total ? Math.round(((entry.completed + entry.approved) / (entry.total * 2)) * 100) : 0
    }))
  }, [requests])

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'
        const [rows, managerRows] = await Promise.all([
          getAttendanceReport(companyId),
          getAdminManagers(companyId)
        ])
        const grouped = (rows || []).reduce((acc, item) => {
          const key = item.date || '-'
          if (!acc[key]) {
            acc[key] = { date: key, present: 0, absent: 0, leave: 0 }
          }
          const status = String(item.status || '').toLowerCase()
          if (status.includes('absent')) {
            acc[key].absent += 1
          } else if (status.includes('leave')) {
            acc[key].leave += 1
          } else {
            acc[key].present += 1
          }
          return acc
        }, {})
        setAttendanceData(Object.values(grouped).slice(-7))
        setManagers(Array.isArray(managerRows) ? managerRows : [])
      } catch {
        setAttendanceData([])
        setManagers([])
      }
    }

    loadAttendance()
  }, [])

  const filters = [
    {
      key: 'department',
      label: 'Department',
      type: 'select',
      options: departments.map((d) => ({ value: d.name, label: d.name }))
    },
    {
      key: 'dateFrom',
      label: 'From Date',
      type: 'date'
    },
    {
      key: 'dateTo',
      label: 'To Date',
      type: 'date'
    },
  ]

  const departmentPerformance = useMemo(() => {
    const counts = [...employees, ...managers].reduce((acc, person) => {
      const key = person.department || person.departmentId || 'Unassigned'
      if (!acc[key]) {
        acc[key] = { employees: 0, managers: 0 }
      }
      const role = String(person.role || person.roleId || '').toLowerCase()
      if (role.includes('manager') || person.managerId || (person.teamMemberIds && person.teamMemberIds.length >= 0)) {
        acc[key].managers += 1
      } else {
        acc[key].employees += 1
      }
      return acc
    }, {})

    return Object.entries(counts).map(([name, count]) => ({
      name,
      employees: count.employees,
      managers: count.managers,
      utilization: count.employees + count.managers > 0 ? Math.round((count.employees / (count.employees + count.managers)) * 100) : 0
    }))
  }, [employees, managers])

  const workforceTrends = useMemo(() => {
    return departmentPerformance.map((item) => ({
      month: item.name,
      headcount: item.employees + item.managers,
      hires: item.employees,
      turnover: item.managers
    }))
  }, [departmentPerformance])

  const reportTemplates = [
    { id: 1, title: 'Productivity Report', description: 'Team and individual productivity metrics', icon: FiTrendingUp },
    { id: 2, title: 'Department Analysis', description: 'Cross-department performance comparison', icon: FiBarChart2 },
    { id: 3, title: 'Payroll Summary', description: 'Detailed payroll breakdown and trends', icon: FiBarChart2 },
    { id: 4, title: 'Attendance Report', description: 'Employee attendance and leave analysis', icon: FiBarChart2 },
    { id: 5, title: 'Workforce Trends', description: 'Hiring, attrition, and headcount trends', icon: FiTrendingUp },
    { id: 6, title: 'Custom Report', description: 'Build your own custom analytics report', icon: FiBarChart2 },
  ]

  const activeReportData =
    activeTab === 'productivity'
      ? performanceData
      : activeTab === 'workforce'
        ? workforceTrends
        : activeTab === 'departments'
          ? departmentPerformance
          : attendanceData

  const activeReportName =
    activeTab === 'productivity'
      ? 'productivity-report'
      : activeTab === 'workforce'
        ? 'workforce-report'
        : activeTab === 'departments'
          ? 'department-performance-report'
          : 'attendance-analysis-report'

  const onExportHeader = async (format) => {
    if (format === 'csv') {
      await exportCsvReport(activeReportData, `${activeReportName}.xlsx.csv`)
      return
    }

    if (format === 'pdf') {
      await exportPdfReport(activeReportData, `${activeReportName}.pdf`, 'Reports & Analytics')
    }
  }

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Reports & Analytics</h1>
          <p className="dash-page-subtitle">Comprehensive insights and data analytics</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary">
            <FiDownload /> Generate Report
          </button>
          <ExportButtons
            onExport={onExportHeader}
            data={activeReportData}
            fileBaseName={activeReportName}
            title="Reports & Analytics"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="dash-card">
        <FiltersBar filters={filters} onFilterChange={(filters) => console.log(filters)} />
      </div>

      {/* Report Tabs */}
      <div className="dash-tabs">
        <button
          className={`dash-tab ${activeTab === 'productivity' ? 'active' : ''}`}
          onClick={() => setActiveTab('productivity')}
        >
          Productivity
        </button>
        <button
          className={`dash-tab ${activeTab === 'workforce' ? 'active' : ''}`}
          onClick={() => setActiveTab('workforce')}
        >
          Workforce
        </button>
        <button
          className={`dash-tab ${activeTab === 'departments' ? 'active' : ''}`}
          onClick={() => setActiveTab('departments')}
        >
          Departments
        </button>
        <button
          className={`dash-tab ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          Attendance
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'productivity' && (
        <div className="dash-grid dash-grid-2">
          <ChartCard 
            title="Productivity Trends" 
            subtitle="Last 7 months performance metrics"
            actions={<ExportButtons data={performanceData} fileBaseName="productivity-trends" title="Productivity Trends" />}
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="productivity" stroke="#7c3aed" strokeWidth={2} name="Productivity" />
                <Line type="monotone" dataKey="efficiency" stroke="#06b6d4" strokeWidth={2} name="Efficiency" />
                <Line type="monotone" dataKey="quality" stroke="#10b981" strokeWidth={2} name="Quality" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard 
            title="Overall Performance Score" 
            subtitle="Composite metric visualization"
            actions={<ExportButtons data={performanceData} fileBaseName="overall-performance-score" title="Overall Performance Score" />}
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="productivity" stackId="1" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.6} />
                <Area type="monotone" dataKey="efficiency" stackId="2" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {activeTab === 'workforce' && (
        <div className="dash-grid dash-grid-2">
          <ChartCard 
            title="Workforce Trends" 
            subtitle="Headcount, turnover, and hiring"
            actions={<ExportButtons data={workforceTrends} fileBaseName="workforce-trends" title="Workforce Trends" />}
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={workforceTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="headcount" stroke="#7c3aed" strokeWidth={2} name="Headcount" />
                <Line type="monotone" dataKey="hires" stroke="#10b981" strokeWidth={2} name="New Hires" />
                <Line type="monotone" dataKey="turnover" stroke="#ef4444" strokeWidth={2} name="Turnover" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard 
            title="Hiring vs Turnover" 
            subtitle="Monthly comparison"
            actions={<ExportButtons data={workforceTrends} fileBaseName="hiring-vs-turnover" title="Hiring vs Turnover" />}
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={workforceTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Bar dataKey="hires" fill="#10b981" name="Hires" />
                <Bar dataKey="turnover" fill="#ef4444" name="Turnover" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {activeTab === 'departments' && (
        <ChartCard 
          title="Department Performance Comparison" 
          subtitle="Employees, budget, and utilization"
          actions={<ExportButtons data={departmentPerformance} fileBaseName="department-performance" title="Department Performance Comparison" />}
        >
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={departmentPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="employees" fill="#7c3aed" name="Employees" />
              <Bar dataKey="utilization" fill="#06b6d4" name="Utilization %" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {activeTab === 'attendance' && (
        <ChartCard 
          title="Attendance Analysis" 
          subtitle="Daily attendance breakdown"
          actions={<ExportButtons data={attendanceData} fileBaseName="attendance-analysis" title="Attendance Analysis" />}
        >
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" fill="#10b981" name="Present" stackId="a" />
              <Bar dataKey="absent" fill="#ef4444" name="Absent" stackId="a" />
              <Bar dataKey="leave" fill="#f59e0b" name="On Leave" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Report Templates */}
      <div className="dash-card">
        <h3 className="dash-card-title">Report Templates</h3>
        <div className="dash-report-grid">
          {reportTemplates.map((template) => {
            const Icon = template.icon
            return (
              <div key={template.id} className="dash-report-card">
                <div className="dash-report-icon">
                  <Icon />
                </div>
                <h4 className="dash-report-title">{template.title}</h4>
                <p className="dash-report-description">{template.description}</p>
                <button className="dash-btn dash-btn-sm dash-btn-secondary">
                  <FiDownload /> Generate
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ReportsPage
