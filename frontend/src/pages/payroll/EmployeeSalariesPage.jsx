import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { getAdminEmployees, getPayrollReport } from '../../services/adminService'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatINR } from '../../utils/currency'

function EmployeeSalariesPage() {
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    const loadRows = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const [employeesResponse, payrollResponse] = await Promise.all([
          getAdminEmployees(companyId),
          getPayrollReport(companyId)
        ])

        const payrollByEmployeeId = (payrollResponse || []).reduce((acc, item) => {
          const key = item.employeeId
          const amount = Number(item.grossSalary || item.netSalary || 0)
          if (!key) return acc
          if (!acc[key] || amount > acc[key]) {
            acc[key] = amount
          }
          return acc
        }, {})

        const normalized = (employeesResponse || []).map((employee) => ({
          id: employee.id,
          name: employee.name || '',
          department: employee.department || '-',
          salary: payrollByEmployeeId[employee.employeeId] || 0,
          status: employee.active ? 'Active' : 'Inactive'
        }))

        setEmployees(normalized)
      } catch {
        setEmployees([])
      }
    }

    loadRows()
  }, [])

  const top = [...employees]
    .sort((a, b) => Number(b.salary || 0) - Number(a.salary || 0))
    .slice(0, 8)
    .map((e) => ({ name: e.name.split(' ')[0], salary: Number(e.salary || 0) / 1000 }))

  const columns = [
    { key: 'name', label: 'Employee', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'salary',
      label: 'Salary',
      sortable: true,
      render: (value) => formatINR(value)
    },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="payroll">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Employees Salary</h1>
          <p className="dash-page-subtitle">Compensation overview and distribution</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Top Salaries" subtitle="Highest earners ($K)" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={top}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Bar dataKey="salary" fill="#7c3aed" name="Salary ($K)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Directory</h3>
            <ExportButtons />
          </div>
          <DataTable columns={columns} data={employees} searchable pageSize={7} />
        </div>
      </div>
    </DashboardLayout>
  )
}

export default EmployeeSalariesPage

