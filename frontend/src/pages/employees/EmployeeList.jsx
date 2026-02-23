import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Table from '../../components/common/Table'
import { useApp } from '../../hooks/useApp'
import { matchesSearch, paginate } from '../../utils/helpers'

function EmployeeList() {
  const navigate = useNavigate()
  const { employees, deleteEmployee, loadingEmployees } = useApp()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [departmentFilter, setDepartmentFilter] = useState('ALL')
  const pageSize = 8

  const departments = useMemo(
    () => ['ALL', ...new Set(employees.map((item) => item.department).filter(Boolean))],
    [employees]
  )

  const filtered = useMemo(
    () =>
      employees.filter((item) => {
        const textMatch =
          matchesSearch(item.name, search) ||
          matchesSearch(item.email, search) ||
          matchesSearch(item.phone, search)
        const statusMatch = statusFilter === 'ALL' || item.status === statusFilter
        const departmentMatch = departmentFilter === 'ALL' || item.department === departmentFilter
        return textMatch && statusMatch && departmentMatch
      }),
    [employees, search, statusFilter, departmentFilter]
  )

  const rows = useMemo(() => paginate(filtered, page, pageSize), [filtered, page])

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Department' },
    {
      key: 'status',
      label: 'Status',
      render: (value) => <Badge text={value} type={value === 'ACTIVE' ? 'success' : 'warning'} />
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <Button variant="ghost" onClick={() => navigate(`/app/employees/${row.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => deleteEmployee(row.id)}>
            Delete
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="stack-lg">
      <section className="card toolbar">
        <Input
          name="search"
          placeholder="Search employee by name/email/phone"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
        />
        <Input
          name="statusFilter"
          as="select"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value)
            setPage(1)
          }}
          options={[
            { label: 'All Statuses', value: 'ALL' },
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Inactive', value: 'INACTIVE' }
          ]}
        />
        <Input
          name="departmentFilter"
          as="select"
          value={departmentFilter}
          onChange={(event) => {
            setDepartmentFilter(event.target.value)
            setPage(1)
          }}
          options={departments.map((department) => ({ label: department, value: department }))}
        />
        <Button onClick={() => navigate('/app/employees/new')}>Add Employee</Button>
      </section>

      <Table
        columns={columns}
        rows={rows}
        page={page}
        pageSize={pageSize}
        total={filtered.length}
        onPageChange={setPage}
        emptyText={loadingEmployees ? 'Loading employees...' : 'No employee records match current filters.'}
      />
    </div>
  )
}

export default EmployeeList
