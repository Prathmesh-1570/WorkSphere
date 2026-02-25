import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { cancelEmployeeRequest, createEmployeeRequest, getEmployeeRequests } from '../../services/employeeRequestService'
import '../../styles/employee-requests-page.css'

function RequestsPage() {
  const [type, setType] = useState('Leave request')
  const [customType, setCustomType] = useState('')
  const [details, setDetails] = useState('')
  const [attachment, setAttachment] = useState({ name: '', url: '' })
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)

  const loadRequests = async () => {
    try {
      setLoading(true)
      const response = await getEmployeeRequests()
      setRequests(response?.data || [])
    } catch (loadError) {
      setError(loadError?.response?.data?.message || 'Unable to load requests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const onSubmit = async () => {
    setError('')
    setSuccess('')
    const resolvedType = type === 'Other' ? customType.trim() : type
    if (!resolvedType || !details.trim()) {
      setError('Request type and details are required.')
      return
    }

    try {
      setLoading(true)
      const response = await createEmployeeRequest({
        type: resolvedType,
        details,
        status: 'Pending',
        attachmentUrl: attachment.url || undefined,
        attachmentName: attachment.name || undefined
      })
      const created = response?.data
      setRequests((prev) => (created ? [created, ...prev] : prev))
      setDetails('')
      setCustomType('')
      setAttachment({ name: '', url: '' })
      setSuccess('Request submitted successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Unable to submit request.')
    } finally {
      setLoading(false)
    }
  }

  const onCancel = async (id) => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')
      await cancelEmployeeRequest(id)
      setRequests((prev) => prev.filter((item) => item.id !== id))
      setSuccess('Request cancelled successfully.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (cancelError) {
      setError(cancelError?.response?.data?.message || 'Unable to cancel request.')
    } finally {
      setLoading(false)
    }
  }

  const handleAttachmentChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      setAttachment({ name: '', url: '' })
      return
    }

    const reader = new FileReader()
    setUploading(true)
    reader.onload = () => {
      setAttachment({ name: file.name, url: String(reader.result || '') })
      setUploading(false)
    }
    reader.onerror = () => {
      setError('Failed to read attachment. Please try another file.')
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  const requestTypes = [
    'Leave request',
    'Reimbursement request',
    'Loan request',
    'Equipment request',
    'Work from home request',
    'Shift change request',
    'Resignation request',
    'Payroll issue',
    'IT support',
    'Policy clarification',
    'Other'
  ]

  const getStatusMeta = (status) => {
    const normalized = String(status || 'Pending').toLowerCase()

    if (normalized === 'completed') {
      return { label: 'Completed', badgeType: 'success', chipClass: 'request-status-completed' }
    }
    if (normalized === 'approved') {
      return { label: 'Approved', badgeType: 'success', chipClass: 'request-status-approved' }
    }
    if (normalized === 'assigned') {
      return { label: 'Assigned', badgeType: 'default', chipClass: 'request-status-assigned' }
    }
    if (normalized === 'forwarded') {
      return { label: 'Forwarded', badgeType: 'default', chipClass: 'request-status-forwarded' }
    }
    if (normalized === 'rejected' || normalized === 'cancelled') {
      return { label: normalized === 'rejected' ? 'Rejected' : 'Cancelled', badgeType: 'danger', chipClass: 'request-status-rejected' }
    }

    return { label: 'Pending', badgeType: 'warning', chipClass: 'request-status-pending' }
  }

  const getWorkStatusMeta = (taskStatus, rowStatus) => {
    const resolvedStatus = taskStatus || (rowStatus === 'Completed' ? 'Completed' : 'Not Started')
    const normalized = String(resolvedStatus).toLowerCase()

    if (normalized.includes('completed')) {
      return { label: resolvedStatus, badgeType: 'success' }
    }
    if (normalized.includes('progress') || normalized.includes('active') || normalized.includes('processing')) {
      return { label: resolvedStatus, badgeType: 'default' }
    }
    if (normalized.includes('rejected') || normalized.includes('cancel')) {
      return { label: resolvedStatus, badgeType: 'danger' }
    }

    return { label: resolvedStatus, badgeType: 'warning' }
  }

  const rows = useMemo(() => {
    return requests.map((item) => ({
      ...item,
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'
    }))
  }, [requests])

  const summary = useMemo(() => {
    const total = requests.length
    const pending = requests.filter((item) => String(item.status || '').toLowerCase() === 'pending').length
    const active = requests.filter((item) => ['assigned', 'forwarded', 'approved'].includes(String(item.status || '').toLowerCase())).length
    const completed = requests.filter((item) => String(item.status || '').toLowerCase() === 'completed').length
    return { total, pending, active, completed }
  }, [requests])

  const columns = [
    { key: 'type', label: 'Request Type', sortable: true },
    {
      key: 'assignedEmployeeName',
      label: 'Handled By',
      sortable: true,
      render: (value, row) => value || row.assignedEmployeeId || '—'
    },
    { key: 'details', label: 'Details', sortable: false },
    { key: 'createdAt', label: 'Created', sortable: true },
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
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => {
        const normalizedStatus = String(row.status || '').toLowerCase()
        const isCompleted = normalizedStatus === 'completed'
        const isPending = normalizedStatus === 'pending'

        if (isCompleted) {
          return <span className="dash-text-muted">Completed</span>
        }

        return (
          <button
            className="dash-btn dash-btn-secondary dash-btn-sm"
            disabled={!isPending}
            onClick={() => onCancel(row.id)}
          >
            Cancel
          </button>
        )
      }
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header employee-requests-header">
        <div>
          <h1 className="dash-page-title">Requests Module</h1>
          <p className="dash-page-subtitle">Modern workspace to submit, monitor, and manage all your requests quickly.</p>
        </div>
      </div>

      <div className="dash-card employee-requests-summary-card">
        <div className="employee-requests-summary-chips">
          <span className="employee-requests-chip">Total: {summary.total}</span>
          <span className="employee-requests-chip is-pending">Pending: {summary.pending}</span>
          <span className="employee-requests-chip is-active">Active: {summary.active}</span>
          <span className="employee-requests-chip is-completed">Completed: {summary.completed}</span>
        </div>
      </div>

      {error ? (
        <div className="dash-card dash-feedback-card dash-feedback-error employee-requests-feedback">
          <p>{error}</p>
        </div>
      ) : null}

      {success ? (
        <div className="dash-card dash-feedback-card manager-dashboard-success employee-requests-feedback">
          <p>{success}</p>
        </div>
      ) : null}

      <div className="dash-card employee-requests-form-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Submit Request</h3>
        </div>
        <div className="dash-grid dash-grid-2 employee-requests-form-grid">
          <label className="employee-requests-field">
            Request Type
            <select className="dash-filter-select" value={type} onChange={(event) => setType(event.target.value)}>
              {requestTypes.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="employee-requests-field">
            Attachment
            <input type="file" className="dash-filter-input" onChange={handleAttachmentChange} />
          </label>
          {type === 'Other' ? (
            <label className="employee-requests-field employee-requests-full-width">
              Custom Issue
              <input className="dash-filter-input" value={customType} onChange={(event) => setCustomType(event.target.value)} placeholder="Describe your issue type" />
            </label>
          ) : null}
          <label className="employee-requests-field employee-requests-full-width">Details<textarea className="dash-filter-input" value={details} onChange={(event) => setDetails(event.target.value)} rows={4} /></label>
        </div>
        {attachment.name ? <p className="dash-text-muted">Attached: {attachment.name}</p> : null}
        {uploading ? <p className="dash-text-muted">Uploading attachment...</p> : null}
        <div className="employee-requests-actions">
          <button className="dash-btn dash-btn-primary" onClick={onSubmit} disabled={loading || uploading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
          <button
            className="dash-btn dash-btn-secondary"
            onClick={() => {
              setType('Leave request')
              setCustomType('')
              setDetails('')
              setAttachment({ name: '', url: '' })
              setError('')
            }}
            disabled={loading}
          >
            Clear Form
          </button>
        </div>
      </div>

      <div className="dash-card employee-requests-table-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Track Request Status</h3>
        </div>
        <DataTable columns={columns} data={rows} searchable={false} pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default RequestsPage
