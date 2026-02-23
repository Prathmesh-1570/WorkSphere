import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import Badge from '../../components/common/Badge'
import { FiCheckSquare, FiClock, FiCheckCircle, FiAlertOctagon } from 'react-icons/fi'
import { getMyTasks, updateTaskStatus } from '../../services/taskService'

function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [statusEdits, setStatusEdits] = useState({})
  const [commentEdits, setCommentEdits] = useState({})

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getMyTasks()
      setTasks(data.map(task => ({
        ...task,
        assignee: task.userId,
        deadline: task.deadline || '-',
        attachmentUrl: task.uploadUrl || task.attachmentUrl || '',
        attachmentName: task.attachmentName || ''
      })))
    } catch (err) {
      console.error('Tasks load error:', err)
      setError(`Failed to load tasks: ${err.response?.data?.message || err.message || 'Please check if backend is running'}`)
      // Set empty array so UI still renders
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (taskId) => {
    if (!taskId) {
      setError('Please select a task first')
      return
    }

    try {
      setError(null)
      setSuccess(null)
      const nextStatus = statusEdits[taskId] || 'Completed'
      const comments = commentEdits[taskId] || ''
      await updateTaskStatus(taskId, nextStatus, comments)
      setSuccess('Task status updated successfully!')
      await loadTasks()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('Failed to update task status')
      console.error(err)
    }
  }

  const getStatusMeta = (status) => {
    const normalized = String(status || 'Pending').toLowerCase()
    if (normalized === 'completed') return { label: 'Completed', type: 'success' }
    if (normalized.includes('progress')) return { label: 'In Progress', type: 'default' }
    if (normalized.includes('block')) return { label: 'Blocked', type: 'danger' }
    return { label: 'Pending', type: 'warning' }
  }

  const getPriorityMeta = (priority) => {
    const normalized = String(priority || 'Medium').toLowerCase()
    if (normalized === 'high') return { label: 'High', type: 'danger' }
    if (normalized === 'low') return { label: 'Low', type: 'default' }
    return { label: 'Medium', type: 'warning' }
  }

  const taskStats = {
    total: tasks.length,
    inProgress: tasks.filter((task) => String(task.status || '').toLowerCase().includes('progress')).length,
    completed: tasks.filter((task) => String(task.status || '').toLowerCase() === 'completed').length,
    blocked: tasks.filter((task) => String(task.status || '').toLowerCase().includes('block')).length
  }

  const columns = [
    {
      key: 'title',
      label: 'Task',
      sortable: true,
      render: (value, row) => (
        <div className="task-cell-main">
          <strong>{value || 'Untitled task'}</strong>
          <small>{row.details || 'No details provided'}</small>
        </div>
      )
    },
    {
      key: 'attachmentUrl',
      label: 'Attachment',
      sortable: false,
      render: (value, row) => (value ? (
        <a href={value} download={row.attachmentName || 'attachment'} rel="noreferrer">View</a>
      ) : '—')
    },
    {
      key: 'deadline',
      label: 'Deadline',
      sortable: true,
      render: (value) => {
        if (!value || value === '-') return '—'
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
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const { label, type } = getStatusMeta(value)
        return <Badge text={label} type={type} />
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
      key: 'updateStatus',
      label: 'Update Status',
      render: (_, row) => (
        row.status === 'Completed' ? (
          <span className="dash-text-muted">—</span>
        ) : (
          <div className="task-status-select-wrap">
            <select
              className="task-status-select"
              value={statusEdits[row.id] || row.status}
              onChange={(event) => setStatusEdits((prev) => ({ ...prev, [row.id]: event.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Blocked">Blocked</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        )
      )
    },
    {
      key: 'comment',
      label: 'Comment',
      render: (_, row) => (
        row.status === 'Completed' ? (
          <span className="dash-text-muted">—</span>
        ) : (
          <input
            className="dash-filter-input task-comment-input"
            value={commentEdits[row.id] || ''}
            onChange={(event) => setCommentEdits((prev) => ({ ...prev, [row.id]: event.target.value }))}
            placeholder="Add note"
          />
        )
      )
    },
    {
      key: 'id',
      label: 'Actions',
      render: (value, row) => (
        row.status !== 'Completed' && (
          <button 
            className="dash-btn dash-btn-secondary dash-btn-sm" 
            onClick={() => handleUpdateStatus(value)}
          >
            Update
          </button>
        )
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Task Management</h1></div>
      
      {error && (
        <div className="dash-card task-alert task-alert-error">
          <p>{error}</p>
        </div>
      )}
      
      {success && (
        <div className="dash-card task-alert task-alert-success">
          <p>{success}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
        <DashboardStatCard title="Assigned" value={taskStats.total} icon={FiCheckSquare} color="primary" />
        <DashboardStatCard title="In Progress" value={taskStats.inProgress} icon={FiClock} color="blue" />
        <DashboardStatCard title="Completed" value={taskStats.completed} icon={FiCheckCircle} color="green" />
        <DashboardStatCard title="Blocked" value={taskStats.blocked} icon={FiAlertOctagon} color="orange" />
      </div>
      
      <div className="dash-card">
        <h3 className="dash-card-title">Assigned Tasks Overview</h3>
        {loading ? (
          <p>Loading tasks...</p>
        ) : (
          <DataTable columns={columns} data={tasks} searchable pageSize={8} />
        )}
      </div>
    </DashboardLayout>
  )
}

export default TasksPage
