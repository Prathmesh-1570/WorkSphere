import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import { useApp } from '../../hooks/useApp'
import { paginate } from '../../utils/helpers'

function RequestList() {
  const navigate = useNavigate()
  const { requests, deleteRequest, loadingRequests } = useApp()
  const [page, setPage] = useState(1)
  const pageSize = 8
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState('ALL')

  const filtered = useMemo(() => {
    return requests.filter((item) => {
      const matchesSearch = item.title?.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter
      const matchesPriority = priorityFilter === 'ALL' || item.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesPriority
    })
  }, [requests, search, statusFilter, priorityFilter])

  const rows = useMemo(() => paginate(filtered, page, pageSize), [filtered, page])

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
          <Button variant="ghost" onClick={() => navigate(`/app/requests/${row.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => deleteRequest(row.id)}>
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
        <Input
          name="priorityFilter"
          as="select"
          value={priorityFilter}
          onChange={(event) => {
            setPriorityFilter(event.target.value)
            setPage(1)
          }}
          options={[
            { label: 'All Priorities', value: 'ALL' },
            { label: 'High', value: 'HIGH' },
            { label: 'Medium', value: 'MEDIUM' },
            { label: 'Low', value: 'LOW' }
          ]}
        />
        <Button onClick={() => navigate('/app/requests/new')}>Create Request</Button>
      </section>

      <Table
        columns={columns}
        rows={rows}
        page={page}
        pageSize={pageSize}
        total={filtered.length}
        onPageChange={setPage}
        emptyText={loadingRequests ? 'Loading requests...' : 'No requests found.'}
      />
    </div>
  )
}

export default RequestList
