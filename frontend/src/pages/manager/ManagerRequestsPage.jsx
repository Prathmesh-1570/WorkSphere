import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { assignRequestToEmployee, forwardRequestToDepartment, getManagerDepartments, getManagerRequests, rejectRequest } from '../../services/managerService'
import { getManagerTeam } from '../../services/managerService'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/manager-requests-page.css'

function ManagerRequestsPage() {
  const { auth } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('All')
  const [departments, setDepartments] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [modalType, setModalType] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [assignForm, setAssignForm] = useState({ userId: '', title: '', deadline: '', priority: 'Medium' })
  const [forwardDepartmentId, setForwardDepartmentId] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState(null)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      const [data, deptRows, teamRows] = await Promise.all([
        getManagerRequests(),
        getManagerDepartments().catch(() => []),
        getManagerTeam().catch(() => [])
      ])
      const normalizedRows = Array.isArray(data)
        ? Array.from(new Map(data.map((item) => [String(item.id), item])).values())
        : []
      setRows(normalizedRows)
      setDepartments(Array.isArray(deptRows) ? deptRows : [])
      setTeamMembers(Array.isArray(teamRows) ? teamRows : [])
    } catch (err) {
      console.error('Failed to load requests:', err)
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  const requestTypes = useMemo(() => {
    const types = new Set(rows.map(r => r.requestType).filter(Boolean))
    return ['All', ...Array.from(types)]
  }, [rows])

  const filtered = useMemo(
    () => {
      const filtered = rows.filter((row) => typeFilter === 'All' || row.requestType === typeFilter)
      // Double-check deduplication by ID in case of duplicates
      return Array.from(new Map(filtered.map((item) => [String(item.id), item])).values())
    },
    [rows, typeFilter]
  )

  const summary = useMemo(() => {
    const total = rows.length
    const pending = rows.filter((row) => String(row.status || '').toLowerCase() === 'pending').length
    const assigned = rows.filter((row) => String(row.status || '').toLowerCase() === 'assigned').length
    const completed = rows.filter((row) => String(row.status || '').toLowerCase() === 'completed').length
    return { total, pending, assigned, completed }
  }, [rows])

  const getStatusMeta = (status) => {
    const normalized = String(status || 'Pending').toLowerCase()

    if (normalized === 'completed') {
      return { label: 'Completed', chipClass: 'request-status-completed' }
    }
    if (normalized === 'approved') {
      return { label: 'Approved', chipClass: 'request-status-approved' }
    }
    if (normalized === 'assigned') {
      return { label: 'Assigned', chipClass: 'request-status-assigned' }
    }
    if (normalized === 'forwarded') {
      return { label: 'Forwarded', chipClass: 'request-status-forwarded' }
    }
    if (normalized === 'rejected' || normalized === 'cancelled') {
      return { label: normalized === 'rejected' ? 'Rejected' : 'Cancelled', chipClass: 'request-status-rejected' }
    }

    return { label: 'Pending', chipClass: 'request-status-pending' }
  }

  const getWorkStatusMeta = (taskStatus, rowStatus) => {
    const resolvedStatus = taskStatus || (String(rowStatus || '').toLowerCase() === 'completed' ? 'Completed' : 'Not Started')
    const normalized = String(resolvedStatus).toLowerCase()

    if (normalized.includes('completed')) return { label: resolvedStatus, badgeType: 'success' }
    if (normalized.includes('progress') || normalized.includes('active') || normalized.includes('processing')) {
      return { label: resolvedStatus, badgeType: 'default' }
    }
    if (normalized.includes('rejected') || normalized.includes('cancel')) return { label: resolvedStatus, badgeType: 'danger' }
    return { label: resolvedStatus, badgeType: 'warning' }
  }

  const handleDecision = async (id, decision) => {
    const comment = window.prompt(`Add ${decision.toLowerCase()} comment (optional):`, '') || ''
    try {
      setActionLoadingId(id)
      await rejectRequest(id, comment)
      await loadRequests()
    } catch (err) {
      console.error(`Failed to ${decision.toLowerCase()} request:`, err)
      alert(`Failed to ${decision.toLowerCase()} request`)
    } finally {
      setActionLoadingId(null)
    }
  }

  const openForwardModal = (row) => {
    setSelectedRequest(row)
    setForwardDepartmentId('')
    setModalType('forward')
  }

  const openAssignModal = (row) => {
    setSelectedRequest(row)
    setAssignForm({ userId: '', title: row.requestType || 'Request follow-up', deadline: '', priority: 'Medium' })
    setModalType('assign')
  }

  const closeModal = () => {
    setModalType('')
    setSelectedRequest(null)
  }

  const handleForward = async () => {
    if (!selectedRequest || !forwardDepartmentId) {
      return
    }
    try {
      setActionLoadingId(selectedRequest.id)
      await forwardRequestToDepartment(selectedRequest.id, forwardDepartmentId)
      await loadRequests()
      closeModal()
    } catch (err) {
      console.error('Failed to forward request:', err)
      alert('Failed to forward request. Please try again.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleAssign = async () => {
    if (!selectedRequest || !assignForm.userId || !assignForm.deadline) {
      return
    }
    try {
      setActionLoadingId(selectedRequest.id)
      await assignRequestToEmployee(selectedRequest.id, assignForm)
      await loadRequests()
      closeModal()
    } catch (err) {
      console.error('Failed to assign request:', err)
      alert('Failed to assign request. Please try again.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const columns = [
    {
      key: 'id',
      label: 'Request ID',
      sortable: true,
      render: (value) => <span className="manager-request-id">#{value}</span>
    },
    {
      key: 'employeeName',
      label: 'Employee',
      sortable: true,
      render: (value, row) => (
        <div className="manager-request-employee">
          <strong>{value || 'Employee'}</strong>
          <small>{row.requestType || 'General request'}</small>
        </div>
      )
    },
    {
      key: 'assignedEmployeeName',
      label: 'Assigned To',
      sortable: true,
      render: (value) => value || '—'
    },
    { key: 'requestType', label: 'Type', sortable: true },
    { key: 'description', label: 'Details', sortable: false },
    {
      key: 'taskStatus',
      label: 'Work Status',
      sortable: true,
      render: (value, row) => {
        const { label, badgeType } = getWorkStatusMeta(value, row.status)
        return <Badge text={label} type={badgeType} />
      }
    },
    {
      key: 'taskComments',
      label: 'Latest Update',
      sortable: false,
      render: (value) => value || '—'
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
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const { label, chipClass } = getStatusMeta(value)
        return (
          <span className={`request-status-chip ${chipClass}`}>
            <span className="request-status-dot" />
            {label}
          </span>
        )
      }
    },
    {
      key: 'id',
      label: 'Actions',
      sortable: false,
      render: (_, row) => {
        const normalizedStatus = String(row.status || '').toLowerCase()
        const isForwardedToCurrentManager =
          normalizedStatus === 'forwarded' &&
          row.assignedManagerId &&
          auth?.user?.id &&
          String(row.assignedManagerId) === String(auth.user.id)

        return normalizedStatus === 'pending' ? (
          <div className="inline-actions request-actions-row">
            <button
              className="dash-btn dash-btn-sm dash-btn-secondary"
              disabled={actionLoadingId === row.id}
              onClick={() => handleDecision(row.id, 'Rejected')}
            >
              {actionLoadingId === row.id ? 'Working...' : 'Reject'}
            </button>
            <button
              className="dash-btn dash-btn-sm dash-btn-secondary"
              disabled={actionLoadingId === row.id}
              onClick={() => openForwardModal(row)}
            >
              Forward
            </button>
            <button
              className="dash-btn dash-btn-sm dash-btn-primary"
              disabled={actionLoadingId === row.id}
              onClick={() => openAssignModal(row)}
            >
              Assign
            </button>
          </div>
        ) : isForwardedToCurrentManager ? (
          <div className="inline-actions request-actions-row">
            <button
              className="dash-btn dash-btn-sm dash-btn-primary"
              disabled={actionLoadingId === row.id}
              onClick={() => openAssignModal(row)}
            >
              {actionLoadingId === row.id ? 'Working...' : 'Assign'}
            </button>
          </div>
        ) : (
          <span className="dash-text-muted">No actions</span>
        )
      }
    }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Request Command Hub</h1>
        </div>
        <div className="dash-card">
          <p>Loading requests...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-requests-header">
        <div>
          <h1 className="dash-page-title">Request Command Hub</h1>
          <p className="dash-page-subtitle">Modern workspace to triage, assign, forward, and resolve employee requests quickly</p>
        </div>
      </div>

      <div className="dash-card manager-requests-summary-card">
        <div className="manager-requests-summary-chips">
          <span className="manager-requests-chip">Total: {summary.total}</span>
          <span className="manager-requests-chip is-pending">Pending: {summary.pending}</span>
          <span className="manager-requests-chip is-assigned">Assigned: {summary.assigned}</span>
          <span className="manager-requests-chip is-completed">Completed: {summary.completed}</span>
        </div>
      </div>

      <div className="dash-card manager-requests-filter-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Request Type Filter</h3></div>
        <div className="toolbar manager-requests-toolbar">
          <div>
            <label htmlFor="request-type">Request type</label>
            <select id="request-type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              {requestTypes.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="dash-card manager-requests-table-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Requests</h3></div>
        <DataTable columns={columns} data={filtered} searchable pageSize={10} />
      </div>

      <Modal isOpen={modalType === 'forward'} onClose={closeModal} title="Forward Request">
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="forward-department">Department</label>
            <select id="forward-department" value={forwardDepartmentId} onChange={(e) => setForwardDepartmentId(e.target.value)}>
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name || dept.id}</option>
              ))}
            </select>
          </div>
          <div className="inline-actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleForward} disabled={!forwardDepartmentId}>Forward</button>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={modalType === 'assign'} onClose={closeModal} title="Assign Request to Employee">
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="assign-employee">Employee</label>
            <select id="assign-employee" value={assignForm.userId} onChange={(e) => setAssignForm((prev) => ({ ...prev, userId: e.target.value }))}>
              <option value="">Select employee</option>
              {teamMembers.map((member) => (
                <option key={member.id} value={member.id}>{member.name || member.email}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="assign-deadline">Deadline</label>
            <input id="assign-deadline" type="date" value={assignForm.deadline} onChange={(e) => setAssignForm((prev) => ({ ...prev, deadline: e.target.value }))} />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="assign-title">Task Title</label>
            <input id="assign-title" value={assignForm.title} onChange={(e) => setAssignForm((prev) => ({ ...prev, title: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="assign-priority">Priority</label>
            <select id="assign-priority" value={assignForm.priority} onChange={(e) => setAssignForm((prev) => ({ ...prev, priority: e.target.value }))}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleAssign} disabled={!assignForm.userId || !assignForm.deadline}>Assign</button>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default ManagerRequestsPage
