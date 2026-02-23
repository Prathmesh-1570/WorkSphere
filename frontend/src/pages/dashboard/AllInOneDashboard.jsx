import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import ChartCard from '../../components/dashboard/ChartCard'
import DashboardActivityPanel from '../../components/dashboard/DashboardActivityPanel'
import { FiUsers, FiCalendar, FiDollarSign, FiTrendingUp, FiPlus } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../hooks/useApp'
import { getPayrollSummary } from '../../services/adminService'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

const COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444']

function AllInOneDashboard() {
  const { auth } = useAuth()
  const { employees, schedules, dashboard } = useApp()
  const [payrollTotal, setPayrollTotal] = useState(0)

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'
        const summary = await getPayrollSummary(companyId)
        setPayrollTotal(Number(summary?.grossSalary || 0))
      } catch {
        setPayrollTotal(0)
      }
    }

    loadSummary()
  }, [])

  const performanceData = dashboard?.trend || []

  const departmentData = useMemo(() => {
    const counts = employees.reduce((acc, employee) => {
      const key = employee.department || 'Unassigned'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [employees])

  const costVsProductivity = useMemo(
    () =>
      performanceData.map((row, index) => ({
        month: row.month || `M${index + 1}`,
        cost: Number(((payrollTotal / 1000) * (0.9 + index * 0.02)).toFixed(1)),
        productivity: row.productivity || 0
      })),
    [payrollTotal, performanceData]
  )
  const rawRole = String(auth?.user?.role || 'Employee').toLowerCase()
  const normalizedRole = rawRole.includes('admin')
    ? 'admin'
    : rawRole.includes('manager')
      ? 'manager'
      : rawRole.includes('payroll')
        ? 'payroll'
        : rawRole.includes('hr') || rawRole.includes('human')
          ? 'hr'
          : 'employee'

  const quickActions = [
    { id: 'add-employee', label: 'Add Employee', icon: FiPlus, roles: ['admin', 'manager', 'hr'] },
    { id: 'create-schedule', label: 'Create Schedule', icon: FiCalendar, roles: ['admin', 'manager'] },
    { id: 'run-payroll', label: 'Run Payroll', icon: FiDollarSign, roles: ['admin', 'payroll'] },
    { id: 'view-reports', label: 'View Reports', icon: FiTrendingUp, roles: ['admin', 'manager', 'hr', 'payroll', 'employee'] },
  ]

  const visibleActions = quickActions.filter((action) => action.roles.includes(normalizedRole))

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Executive Overview</h1>
          <p className="dash-page-subtitle">Company-wide performance, staffing, and cost snapshot</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary">
            <FiPlus /> Create Action
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dash-grid dash-grid-4">
        <DashboardStatCard
          title="Total Employees"
          value={employees.length}
          change={8.2}
          icon={FiUsers}
          color="primary"
        />
        <DashboardStatCard
          title="Active Shifts"
          value={schedules.length}
          change={5.4}
          icon={FiCalendar}
          color="blue"
        />
        <DashboardStatCard
          title="Payroll Cost"
          value={`$${(payrollTotal / 1000).toFixed(1)}K`}
          change={-2.1}
          icon={FiDollarSign}
          color="orange"
        />
        <DashboardStatCard
          title="Productivity Score"
          value={`${dashboard?.kpi?.productivity || 0}%`}
          change={12.5}
          icon={FiTrendingUp}
          color="green"
        />
      </div>

      {/* Charts Row */}
      <div className="dash-grid dash-grid-2">
        <ChartCard 
          title="Cost vs Productivity" 
          subtitle="Monthly comparison (in $1000s)"
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={costVsProductivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="cost"
                stroke="#7c3aed"
                strokeWidth={2}
                name="Cost ($K)"
              />
              <Line
                type="monotone"
                dataKey="productivity"
                stroke="#06b6d4"
                strokeWidth={2}
                name="Productivity %"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard 
          title="Workforce Performance" 
          subtitle="Last 7 months trend"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="productivity" fill="#7c3aed" name="Productivity" />
              <Bar dataKey="efficiency" fill="#06b6d4" name="Efficiency" />
              <Bar dataKey="quality" fill="#f59e0b" name="Quality" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Department Distribution & Activity */}
      <div className="dash-grid dash-grid-3">
        <ChartCard 
          title="Department Distribution" 
          subtitle="Employee count by department"
        >
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="dash-col-span-2">
          <DashboardActivityPanel limit={6} />
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="dash-quick-actions">
        <h3 className="dash-section-title">Executive Actions</h3>
        <div className="dash-grid dash-grid-4">
          {visibleActions.map((action) => {
            const Icon = action.icon
            return (
              <button key={action.id} className="dash-action-card">
                <Icon className="dash-action-icon" />
                <span className="dash-action-label">{action.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AllInOneDashboard
