import { useState, useEffect, useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { getManagerLeaves, approveLeave, rejectLeave } from '../../services/managerService'
import '../../styles/manager-leave-approvals-page.css'

function ManagerLeaveApprovalsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    loadLeaves()
  }, [])

  const loadLeaves = async () => {
    try {
      setLoading(true)
      const data = await getManagerLeaves()
      const normalized = Array.isArray(data)
        ? data.map((item) => ({
            ...item,
            employeeName: item.employeeName || item.name || 'Employee',
            type: item.type || item.leaveType || 'General',
            fromDate: item.fromDate || item.startDate || '-',
            toDate: item.toDate || item.endDate || '-',
            days: item.days || item.numberOfDays || '-',
            reason: item.reason || 'No reason provided',
            status: item.status || 'Pending'
          }))
        : []
      setRows(normalized)
    } catch (err) {
      console.error('Failed to load leaves:', err)
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  const handleDecision = async (id, decision) => {
    try {
      setProcessingId(id)
      const comment = window.prompt(`Add ${decision.toLowerCase()} comment (optional):`, '') || ''
      
      if (decision === 'Approved') {
        await approveLeave(id, comment)
      } else {
        await rejectLeave(id, comment)
      }
      
      // Update local state
      setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status: decision, approverComments: comment } : row)))
    } catch (err) {
      console.error(`Failed to ${decision.toLowerCase()} leave:`, err)
      alert(`Failed to ${decision.toLowerCase()} leave. Please try again.`)
    } finally {
      setProcessingId(null)
    }
  }

  const summary = useMemo(() => {
    const total = rows.length
    const pending = rows.filter((row) => String(row.status || '').toLowerCase() === 'pending').length
    const approved = rows.filter((row) => String(row.status || '').toLowerCase() === 'approved').length
    const rejected = rows.filter((row) => String(row.status || '').toLowerCase() === 'rejected').length
    return { total, pending, approved, rejected }
  }, [rows])

  const filteredRows = useMemo(() => {
    if (statusFilter === 'ALL') return rows
    return rows.filter((row) => String(row.status || '').toUpperCase() === statusFilter)
  }, [rows, statusFilter])

  const columns = [
    {
      key: 'employeeName',
      label: 'Employee',
      sortable: true,
      render: (value, row) => (
        <div className="manager-leave-employee-cell">
          <strong>{value}</strong>
          <small>{row.type}</small>
        </div>
      )
    },
    { key: 'type', label: 'Leave Type', sortable: true },
    { key: 'fromDate', label: 'From', sortable: true },
    { key: 'toDate', label: 'To', sortable: true },
    { key: 'days', label: 'Days', sortable: true },
    {
      key: 'reason',
      label: 'Reason',
      sortable: false,
      render: (value) => <span className="manager-leave-reason-cell">{value}</span>
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const badgeType = value === 'Approved' ? 'success' : value === 'Rejected' ? 'danger' : 'warning'
        return <Badge text={value} type={badgeType} />
      }
    },
    {
      key: 'id',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <div className="inline-actions manager-leave-actions">
          <button
            className="btn btn-primary"
            disabled={row.status !== 'Pending' || processingId === row.id}
            onClick={() => handleDecision(row.id, 'Approved')}
          >
            {processingId === row.id ? 'Saving...' : 'Approve'}
          </button>
          <button
            className="btn btn-danger"
            disabled={row.status !== 'Pending' || processingId === row.id}
            onClick={() => handleDecision(row.id, 'Rejected')}
          >
            {processingId === row.id ? 'Saving...' : 'Reject'}
          </button>
        </div>
      )
    }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Leave Approval System</h1>
        </div>
        <div className="dash-card">
          <p>Loading leave requests...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-leave-header">
        <div>
          <h1 className="dash-page-title">Leave Approval System</h1>
          <p className="dash-page-subtitle">Modern review workspace for quick decisions and transparent leave tracking</p>
        </div>
      </div>

      <div className="dash-card manager-leave-summary-card">
        <div className="manager-leave-summary-chips">
          <span className="manager-leave-chip">Total: {summary.total}</span>
          <span className="manager-leave-chip is-pending">Pending: {summary.pending}</span>
          <span className="manager-leave-chip is-approved">Approved: {summary.approved}</span>
          <span className="manager-leave-chip is-rejected">Rejected: {summary.rejected}</span>
        </div>
      </div>

      <div className="dash-card manager-leave-filter-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Filter by status</h3></div>
        <div className="manager-leave-filter-tabs">
          <button className={`dash-btn dash-btn-sm ${statusFilter === 'ALL' ? 'dash-btn-primary' : 'dash-btn-secondary'}`} onClick={() => setStatusFilter('ALL')}>All</button>
          <button className={`dash-btn dash-btn-sm ${statusFilter === 'PENDING' ? 'dash-btn-primary' : 'dash-btn-secondary'}`} onClick={() => setStatusFilter('PENDING')}>Pending</button>
          <button className={`dash-btn dash-btn-sm ${statusFilter === 'APPROVED' ? 'dash-btn-primary' : 'dash-btn-secondary'}`} onClick={() => setStatusFilter('APPROVED')}>Approved</button>
          <button className={`dash-btn dash-btn-sm ${statusFilter === 'REJECTED' ? 'dash-btn-primary' : 'dash-btn-secondary'}`} onClick={() => setStatusFilter('REJECTED')}>Rejected</button>
        </div>
      </div>

      <div className="dash-card manager-leave-table-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Leave requests</h3></div>
        <DataTable columns={columns} data={filteredRows} searchable pageSize={10} />
      </div>
    </DashboardLayout>
  )
}

export default ManagerLeaveApprovalsPage
