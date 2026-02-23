import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { getManagerLeaves, approveLeave, rejectLeave } from '../../services/managerService'

function ManagerLeaveApprovalsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLeaves()
  }, [])

  const loadLeaves = async () => {
    try {
      setLoading(true)
      const data = await getManagerLeaves()
      setRows(data)
    } catch (err) {
      console.error('Failed to load leaves:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDecision = async (id, decision) => {
    try {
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
    }
  }

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'type', label: 'Leave Type', sortable: true },
    { key: 'fromDate', label: 'From', sortable: true },
    { key: 'toDate', label: 'To', sortable: true },
    { key: 'days', label: 'Days', sortable: true },
    { key: 'reason', label: 'Reason', sortable: false },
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
        <div className="inline-actions">
          <button
            className="btn btn-primary"
            disabled={row.status !== 'Pending'}
            onClick={() => handleDecision(row.id, 'Approved')}
          >
            Approve
          </button>
          <button
            className="btn btn-danger"
            disabled={row.status !== 'Pending'}
            onClick={() => handleDecision(row.id, 'Rejected')}
          >
            Reject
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
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Leave Approval System</h1>
          <p className="dash-page-subtitle">Review pending leave requests, approve/reject, add comments, and track leave history and balance</p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Leave requests</h3></div>
        <DataTable columns={columns} data={rows} searchable pageSize={10} />
      </div>
    </DashboardLayout>
  )
}

export default ManagerLeaveApprovalsPage
