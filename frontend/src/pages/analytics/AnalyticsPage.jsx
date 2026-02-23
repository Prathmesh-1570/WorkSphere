import { useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function AnalyticsPage() {
  const { dashboard, employees } = useApp()
  const performanceData = dashboard?.trend || []

  const costAndHeadcount = useMemo(
    () =>
      performanceData.map((row, idx) => ({
        month: row.month,
        productivity: row.productivity,
        efficiency: row.efficiency,
        payrollCost: Number((employees.length * (2.8 + idx * 0.05)).toFixed(1))
      })),
    [employees.length, performanceData]
  )

  const deptUtilization = useMemo(() => {
    const counts = employees.reduce((acc, employee) => {
      const key = employee.department || 'Unassigned'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})

    return Object.entries(counts).map(([department, headcount]) => ({
      department,
      headcount,
      utilization: 80
    }))
  }, [employees])

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Analytics</h1>
          <p className="dash-page-subtitle">Cross-module insights and performance trends</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Cost & Productivity" subtitle="Payroll vs productivity trend" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={costAndHeadcount}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="payrollCost" stroke="#7c3aed" strokeWidth={3} name="Payroll ($K)" />
              <Line type="monotone" dataKey="productivity" stroke="#06b6d4" strokeWidth={2} name="Productivity" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Performance Mix" subtitle="Efficiency vs quality coverage" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="efficiency" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} />
              <Area type="monotone" dataKey="quality" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.18} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Department Utilization" subtitle="Headcount and utilization score" actions={<ExportButtons />}>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={deptUtilization}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="department" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip />
            <Legend />
            <Bar dataKey="headcount" fill="#7c3aed" name="Headcount" />
            <Bar dataKey="utilization" fill="#06b6d4" name="Utilization %" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </DashboardLayout>
  )
}

export default AnalyticsPage

