import { useMemo, useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import { FiClipboard, FiClock, FiCheckCircle, FiAlertCircle, FiPlus, FiX } from 'react-icons/fi'
import { getManagerTasks, assignTask, updateTask, getManagerTeam } from '../../services/managerService'
import '../../styles/manager-tasks-page.css'

const statuses = ['Pending', 'In Progress', 'Completed']

function ManagerTasksPage() {
  const [rows, setRows] = useState([])
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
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
      setError('Please fill in all required fields')
      return
    }
    
    try {
      setError(null)
      const newTask = await assignTask(form)
      setRows((prev) => [newTask, ...prev])
      setSuccess('Task created successfully!')
      setShowForm(false)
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
      setError('Failed to create task')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setError(null)
    setForm({
      title: '',
      userId: team[0]?.id || '',
      deadline: '',
      status: 'Pending',
      priority: 'Medium',
      description: ''
    })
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
      key: 'lastUpdatedAt',
      label: 'Updated',
      sortable: true,
      render: (value) => {
        if (!value) return '—'
        try {
          const parsed = new Date(value)
          if (Number.isNaN(parsed.getTime())) return value
          return (
            <div className="task-updated-cell">
              <strong>{parsed.toLocaleDateString()}</strong>
              <small>{parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
            </div>
          )
        } catch (e) {
          return value
        }
      }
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
      <div className="manager-tasks-container">
        <div className="dash-page-header manager-tasks-header">
          <div>
            <h1 className="dash-page-title">Task Management</h1>
            <p className="dash-page-subtitle">Create tasks, assign employees, update deadlines, track progress, and monitor status</p>
          </div>
          <button className="dash-btn dash-btn-primary" onClick={() => setShowForm(!showForm)}>
            <FiPlus /> Create Task
          </button>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {showForm && (
          <div className="manager-tasks-form-card">
            <h3 className="form-title">Create New Task</h3>
            <form onSubmit={(e) => { e.preventDefault(); handleCreateTask() }} className="task-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Task Title</label>
                  <input
                    type="text"
                    placeholder="Enter task title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Assign To</label>
                  <select
                    value={form.userId}
                    onChange={(e) => setForm({ ...form, userId: e.target.value })}
                    className="form-input"
                  >
                    {team.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="form-input"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Enter task description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-input"
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-save">Save Task</button>
                <button type="button" className="btn-cancel" onClick={handleCancel}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
          <DashboardStatCard title="Total Tasks" value={taskStats.total} icon={FiClipboard} color="primary" />
          <DashboardStatCard title="In Progress" value={taskStats.inProgress} icon={FiClock} color="blue" />
          <DashboardStatCard title="Completed" value={taskStats.completed} icon={FiCheckCircle} color="green" />
          <DashboardStatCard title="High Priority" value={taskStats.highPriority} icon={FiAlertCircle} color="orange" />
        </div>

        <div className="dash-card manager-tasks-filter-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Task Status Filter</h3>
          </div>
          <div className="filter-toolbar">
            <div className="filter-group">
              <label htmlFor="task-status">Status</label>
              <select id="task-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="filter-select">
                <option value="All">All</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="dash-card manager-tasks-list-card">
          <h3 className="dash-card-title">All Tasks</h3>
          {filteredRows.length > 0 ? (
            <DataTable columns={columns} data={filteredRows} searchable pageSize={10} />
          ) : (
            <p className="text-center text-muted">No tasks found. Create one to get started!</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerTasksPage
