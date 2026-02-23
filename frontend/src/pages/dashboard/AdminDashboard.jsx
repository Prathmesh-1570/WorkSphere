import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import ChartCard from '../../components/dashboard/ChartCard'
import DashboardActivityPanel from '../../components/dashboard/DashboardActivityPanel'
import DataTable from '../../components/dashboard/DataTable'
import { useNavigate } from 'react-router-dom'
import { FiUsers, FiDollarSign, FiTrendingUp, FiAlertTriangle, FiMail } from 'react-icons/fi'
import { getPayrollReport, getPerformanceData } from '../../services/adminService'
import { sendEmail, makeRoleBroadcastTemplate } from '../../services/emailService'
import { useApp } from '../../hooks/useApp'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function AdminDashboard() {
  const navigate = useNavigate()
  const { employees, dashboard } = useApp()
  const [payrollData, setPayrollData] = useState([])
  const [performanceData, setPerformanceData] = useState([])

  useEffect(() => {
    const loadDashboardRows = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const [payrollRows, performanceRows] = await Promise.all([
          getPayrollReport(companyId),
          getPerformanceData(companyId)
        ])

          const employeeNameById = (employees || []).reduce((acc, employee) => {
            if (employee?.id != null) acc[String(employee.id)] = employee.name
            if (employee?.employeeId != null) acc[String(employee.employeeId)] = employee.name
            return acc
          }, {})

        const normalizedPayroll = (payrollRows || []).map((item) => ({
          id: item.id,
            employeeName: employeeNameById[String(item.employeeId)] || item.employeeId || 'Unknown Employee',
          period: item.month || '-',
          grossPay: Number(item.grossSalary || 0),
          netPay: Number(item.netSalary || 0),
          status: item.netSalary != null ? 'Processed' : 'Pending'
        }))
        setPayrollData(normalizedPayroll)

        const normalizedPerformance = (performanceRows || []).map((item) => ({
          month: item.period || '-',
          productivity: Number(item.score || 0),
          efficiency: Math.max(0, Number(item.score || 0) - 5)
        }))
        setPerformanceData(normalizedPerformance)
      } catch {
        setPayrollData([])
        setPerformanceData(dashboard?.trend || [])
      }
    }

    loadDashboardRows()
  }, [dashboard?.trend, employees])

  const payrollCost = useMemo(
    () => payrollData.reduce((sum, item) => sum + Number(item.grossPay || 0), 0),
    [payrollData]
  )

  const productivity = dashboard?.kpi?.productivity || 0

  const payrollColumns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'period', label: 'Period', sortable: true },
    { key: 'grossPay', label: 'Gross', sortable: true, render: (value) => `$${value.toFixed(2)}` },
    { key: 'netPay', label: 'Net', sortable: true, render: (value) => `$${value.toFixed(2)}` },
    { key: 'status', label: 'Status', sortable: true }
  ]

  const onBroadcast = async () => {
    const template = makeRoleBroadcastTemplate('ADMIN')
    await sendEmail(template)
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Admin Command Center</h1>
          <p className="dash-page-subtitle">Enterprise-wide operations, cost, compliance, and workforce oversight</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary" onClick={onBroadcast}>
            <FiMail /> Email Organization
          </button>
        </div>
      </div>

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Total Employees" value={employees.length} change={7.1} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Total Payroll" value={`$${(payrollCost / 1000).toFixed(1)}K`} change={2.4} icon={FiDollarSign} color="orange" />
        <DashboardStatCard title="Productivity" value={`${productivity}%`} change={4.3} icon={FiTrendingUp} color="green" />
        <DashboardStatCard title="Risk Alerts" value={3} change={-12.0} icon={FiAlertTriangle} color="red" />
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Enterprise Performance Trend" subtitle="Cross-functional productivity trajectory">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="productivity" stroke="#7c3aed" strokeWidth={2} />
              <Line type="monotone" dataKey="efficiency" stroke="#06b6d4" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <DashboardActivityPanel limit={6} />
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Payroll Governance Table</h3>
        </div>
        <DataTable columns={payrollColumns} data={payrollData} searchable pageSize={6} />
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Executive Notes</h3>
        <p className="dash-text-muted">Industry pattern: weekly executive review combines staffing, payroll variance, overtime risk, and unresolved workflow blockers in one board-level snapshot.</p>
      </div>
    </DashboardLayout>
  )
}

export default AdminDashboard
