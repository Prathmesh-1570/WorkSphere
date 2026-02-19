import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Table from '../../components/common/Table'
import Loader from '../../components/common/Loader'
import Badge from '../../components/common/Badge'
import { deleteUser, getUsers } from '../../services/userService'

const fallbackUsers = [
  {
    id: 1,
    name: 'Ava Johnson',
    email: 'ava@worksphere.com',
    phone: '+1-202-555-0180',
    role: 'MANAGER',
    department: 'Operations',
    status: 'ACTIVE'
  },
  {
    id: 2,
    name: 'Noah Smith',
    email: 'noah@worksphere.com',
    phone: '+1-202-555-0139',
    role: 'EMPLOYEE',
    department: 'Support',
    status: 'INACTIVE'
  }
]

function UserList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(1)
  const pageSize = 8
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [departmentFilter, setDepartmentFilter] = useState('ALL')

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await getUsers()
        const payload = response?.data?.content || response?.data || []
        setUsers(Array.isArray(payload) && payload.length > 0 ? payload : fallbackUsers)
      } catch {
        setUsers(fallbackUsers)
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [])

  const departments = useMemo(() => {
    const source = users.map((user) => user.department).filter(Boolean)
    return ['ALL', ...new Set(source)]
  }, [users])

  const filtered = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase())
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter
      const matchesDepartment = departmentFilter === 'ALL' || user.department === departmentFilter
      return matchesSearch && matchesRole && matchesDepartment
    })
  }, [users, search, roleFilter, departmentFilter])

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page])

  const onDelete = async (id) => {
    try {
      await deleteUser(id)
    } catch {
      // Keep UI responsive even if backend endpoint is unavailable.
    }
    setUsers((prev) => prev.filter((item) => item.id !== id))
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'role',
      label: 'Role',
      render: (value) => <Badge text={value} type="default" />
    },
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
          <Button variant="ghost" onClick={() => navigate(`/users/${row.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => onDelete(row.id)}>
            Delete
          </Button>
        </div>
      )
    }
  ]

  if (loading) {
    return <Loader text="Loading users..." />
  }

  return (
    <div className="stack-lg">
      <section className="card toolbar">
        <Input
          name="search"
          placeholder="Search users by name or email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
        />
        <Input
          name="roleFilter"
          as="select"
          value={roleFilter}
          onChange={(event) => {
            setRoleFilter(event.target.value)
            setPage(1)
          }}
          options={[
            { label: 'All Roles', value: 'ALL' },
            { label: 'Admin', value: 'ADMIN' },
            { label: 'Manager', value: 'MANAGER' },
            { label: 'Employee', value: 'EMPLOYEE' }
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
        <Button onClick={() => navigate('/users/new')}>Add User</Button>
      </section>

      <Table
        columns={columns}
        rows={paginatedRows}
        page={page}
        pageSize={pageSize}
        total={filtered.length}
        onPageChange={setPage}
        emptyText="No users match your filters."
      />
    </div>
  )
}

export default UserList
