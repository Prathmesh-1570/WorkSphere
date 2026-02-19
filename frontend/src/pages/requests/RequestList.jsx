import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import { deleteRequest, getRequests } from '../../services/requestService'

const fallbackRequests = [
  {
    id: 101,
    title: 'Laptop Provisioning',
    priority: 'HIGH',
    deadline: '2026-02-26',
    createdBy: 'Ava Johnson',
    assignedTo: 'Mia Walker',
    status: 'IN_PROGRESS'
  },
  {
    id: 102,
    title: 'Policy Review',
    priority: 'MEDIUM',
    deadline: '2026-03-05',
    createdBy: 'Mason Lee',
    assignedTo: 'Noah Smith',
    status: 'OPEN'
  }
]

function RequestList() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const pageSize = 8
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getRequests()
        setItems(response?.data?.content || response?.data || fallbackRequests)
      } catch {
        setItems(fallbackRequests)
      }
    }

    load()
  }, [])

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.title?.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [items, search, statusFilter])

  const rows = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page])

  const onDelete = async (id) => {
    try {
      await deleteRequest(id)
    } catch {
      // keep optimistic local behavior
    }
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const priorityVariant = {
    LOW: 'success',
    MEDIUM: 'warning',
    HIGH: 'danger'
  }

  const statusVariant = {
    OPEN: 'default',
    IN_PROGRESS: 'warning',
    COMPLETED: 'success'
  }

  const columns = [
    { key: 'title', label: 'Title' },
    {
      key: 'priority',
      label: 'Priority',
      render: (value) => <Badge text={value} type={priorityVariant[value] || 'default'} />
    },
    { key: 'deadline', label: 'Deadline' },
    { key: 'createdBy', label: 'Created By' },
    { key: 'assignedTo', label: 'Assigned To' },
    {
      key: 'status',
      label: 'Status',
      render: (value) => <Badge text={value} type={statusVariant[value] || 'default'} />
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <Button variant="ghost" onClick={() => navigate(`/requests/${row.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => onDelete(row.id)}>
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
          placeholder="Search by request title"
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
            { label: 'Open', value: 'OPEN' },
            { label: 'In Progress', value: 'IN_PROGRESS' },
            { label: 'Completed', value: 'COMPLETED' }
          ]}
        />
        <Button onClick={() => navigate('/requests/new')}>Create Request</Button>
      </section>

      <Table columns={columns} rows={rows} page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} />
    </div>
  )
}

export default RequestList
