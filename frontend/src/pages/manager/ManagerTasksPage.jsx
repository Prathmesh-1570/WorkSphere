import { useMemo, useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import { FiClipboard, FiClock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { getManagerTasks, assignTask, updateTask, getManagerTeam } from '../../services/managerService'

const statuses = ['Pending', 'In Progress', 'Completed']

function ManagerTasksPage() {
  const [rows, setRows] = useState([])
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    userId: '',
    deadline: '',
    status: 'Pending',
    priority: 'Medium',
    description: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [tasksData, teamData] = await Promise.all([
        getManagerTasks(),
        getManagerTeam()
      ])
      setRows(tasksData)
      setTeam(teamData)
      if (teamData.length > 0) {
        setForm(prev => ({ ...prev, userId: teamData[0].id }))
      }
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredRows = useMemo(
    () => rows.filter((row) => statusFilter === 'All' || row.status === statusFilter),
    [rows, statusFilter]
  )

  const taskStats = useMemo(() => {
    const total = rows.length
    const completed = rows.filter((row) => String(row.status || '').toLowerCase() === 'completed').length
    const inProgress = rows.filter((row) => String(row.status || '').toLowerCase().includes('progress')).length
    const highPriority = rows.filter((row) => String(row.priority || '').toLowerCase() === 'high').length
    return { total, completed, inProgress, highPriority }
  }, [rows])

  const handleStatusUpdate = async (taskId, nextStatus) => {
    try {
      await updateTask(taskId, { status: nextStatus })
      setRows((prev) => prev.map((row) => (row.id === taskId ? { ...row, status: nextStatus } : row)))
    } catch (err) {
      console.error('Failed to update task:', err)
      alert('Failed to update task status')
    }
  }

  const handleCreateTask = async () => {
    if (!form.title || !form.userId || !form.deadline) {
      alert('Please fill in all required fields')
      return
    }
    
    try {
      const newTask = await assignTask(form)
      setRows((prev) => [newTask, ...prev])
      setIsOpen(false)
      setForm({ 
        title: '', 
        userId: team[0]?.id || '', 
        deadline: '', 
        status: 'Pending', 
        priority: 'Medium', 
        description: '' 
      })
    } catch (err) {
      console.error('Failed to create task:', err)
      alert('Failed to create task')
    }
  }

  const getTaskStatusMeta = (status) => {
    const normalized = String(status || 'Pending').toLowerCase()
    if (normalized === 'completed') return { label: 'Completed', type: 'success' }
    if (normalized.includes('progress')) return { label: 'In Progress', type: 'default' }
    return { label: 'Pending', type: 'warning' }
  }

  const getPriorityMeta = (priority) => {
    const normalized = String(priority || 'Medium').toLowerCase()
    if (normalized === 'high') return { label: 'High', type: 'danger' }
    if (normalized === 'low') return { label: 'Low', type: 'default' }
    return { label: 'Medium', type: 'warning' }
  }

  const columns = [
    {
      key: 'title',
      label: 'Task',
      sortable: true,
      render: (value, row) => (
        <div className="task-cell-main">
          <strong>{value || 'Untitled task'}</strong>
          <small>{row.description || 'No description provided'}</small>
        </div>
      )
    },
    { key: 'employeeName', label: 'Assigned To', sortable: true },
    {
      key: 'deadline',
      label: 'Deadline',
      sortable: true,
      render: (value) => {
        if (!value) return '—'
        const parsed = new Date(value)
        if (Number.isNaN(parsed.getTime())) return value
        return (
          <div className="task-deadline-cell">
            <strong>{parsed.toLocaleDateString()}</strong>
            <small>{parsed.toLocaleDateString(undefined, { weekday: 'short' })}</small>
          </div>
        )
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (value) => {
        const { label, type } = getPriorityMeta(value)
        return <Badge text={label} type={type} />
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const { label, type } = getTaskStatusMeta(value)
        return <Badge text={label} type={type} />
      }
    },
    {
      key: 'id',
      label: 'Update',
      sortable: false,
      render: (_, row) => (
        <div className="task-status-select-wrap">
          <select className="task-status-select" value={row.status} onChange={(event) => handleStatusUpdate(row.id, event.target.value)}>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      )
    }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Task Management</h1>
        </div>
        <div className="dash-card">
          <p>Loading tasks...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Task Management</h1>
          <p className="dash-page-subtitle">Create tasks, assign employees, update deadlines, track progress, and monitor status</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary" onClick={() => setIsOpen(true)}>Create Task</button>
        </div>
      </div>

      <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
        <DashboardStatCard title="Total Tasks" value={taskStats.total} icon={FiClipboard} color="primary" />
        <DashboardStatCard title="In Progress" value={taskStats.inProgress} icon={FiClock} color="blue" />
        <DashboardStatCard title="Completed" value={taskStats.completed} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="High Priority" value={taskStats.highPriority} icon={FiAlertCircle} color="orange" />
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Task Status Filter</h3>
        </div>
        <div className="toolbar">
          <div>
            <label htmlFor="task-status">Status</label>
            <select id="task-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="All">All</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <DataTable columns={columns} data={filteredRows} searchable pageSize={10} />
      </div>

      <Modal title="Create Task" isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="task-title">Task title</label>
            <input id="task-title" value={form.title} onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="task-employee">Assign to</label>
            <select id="task-employee" value={form.userId} onChange={(event) => setForm((prev) => ({ ...prev, userId: event.target.value }))}>
              {team.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="task-deadline">Deadline</label>
            <input id="task-deadline" type="date" value={form.deadline} onChange={(event) => setForm((prev) => ({ ...prev, deadline: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" value={form.priority} onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="task-description">Description</label>
            <textarea id="task-description" value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} />
          </div>
        </div>
        <div className="inline-actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={handleCreateTask}>Save Task</button>
          <button className="btn btn-ghost" onClick={() => setIsOpen(false)}>Cancel</button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default ManagerTasksPage
