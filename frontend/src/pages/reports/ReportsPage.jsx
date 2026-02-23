import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { useApp } from '../../hooks/useApp'
import { getAdminManagers } from '../../services/adminService'
import { exportCsvReport, exportPdfReport } from '../../services/reportService'

const colors = ['#2563eb', '#f59e0b']

function ReportsPage() {
  const { employees, requests, departments } = useApp()
  const [managers, setManagers] = useState([])
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    department: 'ALL',
    employee: 'ALL'
  })

  const onChange = (event) => {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    const loadManagers = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || authParsed?.user?.companyCode || 'CORP-001'
        const rows = await getAdminManagers(companyId)
        setManagers(Array.isArray(rows) ? rows : [])
      } catch {
        setManagers([])
      }
    }
    loadManagers()
  }, [])

  const normalizedEmployees = useMemo(() => {
    return employees.map((employee) => {
      const firstName = String(employee.name || 'Employee').split(' ')[0]
      const taskCount = requests.filter((item) => {
        const assigned = String(item.assignedTo || item.assignedToId || item.employee || item.employeeId || '').toLowerCase()
        return assigned === String(employee.id || '').toLowerCase() || assigned === String(employee.name || '').toLowerCase()
      }).length

      return {
        ...employee,
        shortName: firstName,
        taskCount
      }
    })
  }, [employees, requests])

  const filteredEmployees = useMemo(() => {
    return normalizedEmployees.filter((employee) => {
      const matchesDepartment = filters.department === 'ALL' || String(employee.department || '').toUpperCase() === filters.department.toUpperCase()
      const matchesEmployee = filters.employee === 'ALL' || String(employee.id) === filters.employee
      return matchesDepartment && matchesEmployee
    })
  }, [normalizedEmployees, filters.department, filters.employee])

  const heading = useMemo(() => {
    const dateRange = filters.startDate && filters.endDate ? `${filters.startDate} to ${filters.endDate}` : 'All dates'
    return `Report scope: ${dateRange}, ${filters.department} department, ${filters.employee} employee`
  }, [filters])

  const productivity = useMemo(
    () => filteredEmployees.map((employee) => ({ employee: employee.shortName, tasks: employee.taskCount })),
    [filteredEmployees]
  )

  const completionRate = useMemo(() => {
    const completed = requests.filter((item) => item.status === 'COMPLETED').length
    const pending = requests.length - completed
    return [
      { name: 'Completed', value: completed || 0 },
      { name: 'Pending', value: pending || 0 }
    ]
  }, [requests])

  const departmentWorkload = useMemo(
    () => {
      const counts = [...employees, ...managers].reduce((acc, item) => {
        const departmentName = item.department || item.departmentId || 'Unassigned'
        acc[departmentName] = (acc[departmentName] || 0) + 1
        return acc
      }, {})
      return Object.entries(counts).map(([department, load]) => ({ department, load }))
    },
    [employees, managers]
  )

  return (
    <div className="stack-lg">
      <section className="card toolbar report-toolbar">
        <Input label="Start Date" name="startDate" type="date" value={filters.startDate} onChange={onChange} />
        <Input label="End Date" name="endDate" type="date" value={filters.endDate} onChange={onChange} />
        <Input
          label="Department"
          name="department"
          as="select"
          value={filters.department}
          onChange={onChange}
          options={[
            { label: 'All Departments', value: 'ALL' },
            ...departments.map((department) => ({ label: department.name || department.id, value: department.name || department.id }))
          ]}
        />
        <Input
          label="Employee"
          name="employee"
          as="select"
          value={filters.employee}
          onChange={onChange}
          options={[
            { label: 'All Employees', value: 'ALL' },
            ...employees.map((employee) => ({ label: employee.name || employee.email || employee.id, value: employee.id }))
          ]}
        />
      </section>

      <p className="muted">{heading}</p>

      <div className="inline-actions">
        <Button onClick={() => exportCsvReport(requests, 'worksphere-requests-report.xlsx.csv')}>Export Excel</Button>
        <Button variant="ghost" onClick={() => exportPdfReport(requests, 'worksphere-requests-report.pdf', 'WorkSphere Requests Report')}>
          Export PDF
        </Button>
      </div>

      <section className="grid-two">
        <div className="card chart-card">
          <h3>Employee Productivity</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={productivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="employee" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tasks" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3>Request Completion Rate</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={completionRate} dataKey="value" nameKey="name" outerRadius={90} label>
                {completionRate.map((entry, index) => (
                  <Cell key={`cell-${entry.name}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="card chart-card">
        <h3>Department Workload</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={departmentWorkload}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="department" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="load" fill="#0f172a" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default ReportsPage
