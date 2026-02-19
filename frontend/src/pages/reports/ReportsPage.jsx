import { useMemo, useState } from 'react'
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

const productivity = [
  { employee: 'Ava', tasks: 34 },
  { employee: 'Noah', tasks: 29 },
  { employee: 'Mia', tasks: 41 },
  { employee: 'Liam', tasks: 25 }
]

const completionRate = [
  { name: 'Completed', value: 72 },
  { name: 'Pending', value: 28 }
]

const departmentWorkload = [
  { department: 'Operations', load: 44 },
  { department: 'HR', load: 29 },
  { department: 'IT', load: 36 },
  { department: 'Finance', load: 24 }
]

const colors = ['#2563eb', '#f59e0b']

function ReportsPage() {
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

  const heading = useMemo(() => {
    const dateRange = filters.startDate && filters.endDate ? `${filters.startDate} to ${filters.endDate}` : 'All dates'
    return `Report scope: ${dateRange}, ${filters.department} department, ${filters.employee} employee`
  }, [filters])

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
            { label: 'Operations', value: 'Operations' },
            { label: 'HR', value: 'HR' },
            { label: 'IT', value: 'IT' }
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
            { label: 'Ava', value: 'Ava' },
            { label: 'Noah', value: 'Noah' },
            { label: 'Mia', value: 'Mia' }
          ]}
        />
      </section>

      <p className="muted">{heading}</p>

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
