import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { applyLeave, getMyLeaves, cancelLeave } from '../../services/leaveService'

function LeavePage() {
  const [request, setRequest] = useState({ type: 'Casual Leave', fromDate: '', toDate: '', reason: '' })
  const [leaveHistory, setLeaveHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    loadLeaveData()
  }, [])

  const loadLeaveData = async () => {
    try {
      setLoading(true)
      setError(null)
      const leaves = await getMyLeaves()
      setLeaveHistory(leaves.map(leave => ({
        ...leave,
        from: leave.fromDate,
        to: leave.toDate,
        days: leave.days || calculateDays(leave.fromDate, leave.toDate)
      })))
    } catch (err) {
      console.error('Leave load error:', err)
      setError(`Failed to load leave data: ${err.response?.data?.message || err.message || 'Please check if backend is running'}`)
      // Set empty array so UI still renders
      setLeaveHistory([])
    } finally {
      setLoading(false)
    }
  }

  const calculateDays = (from, to) => {
    if (!from || !to) return 0
    const fromDate = new Date(from)
    const toDate = new Date(to)
    const diffTime = Math.abs(toDate - fromDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays + 1
  }

  const calculateLeaveBalance = (leaveType) => {
    const totalLeaves = {
      'Casual Leave': 12,
      'Sick Leave': 10,
      'Paid Leave': 15,
      'Work From Home': 24,
      'Half Day': 12
    }
    
    const usedLeaves = leaveHistory
      .filter(leave => leave.type === leaveType && leave.status === 'Approved')
      .reduce((sum, leave) => sum + (leave.days || 0), 0)
    
    return Math.max(0, (totalLeaves[leaveType] || 0) - usedLeaves)
  }

  const handleSubmitLeave = async () => {
    if (!request.fromDate || !request.toDate || !request.reason) {
      setError('Please fill in all fields')
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      setSuccess(null)
      await applyLeave(request)
      setSuccess('Leave request submitted successfully!')
      setRequest({ type: 'Casual Leave', fromDate: '', toDate: '', reason: '' })
      await loadLeaveData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to submit leave request')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelLeave = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) {
      return
    }

    try {
      setError(null)
      await cancelLeave(id)
      setSuccess('Leave request cancelled successfully!')
      await loadLeaveData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to cancel leave request')
      console.error(err)
    }
  }

  const leaveTypes = ['Casual Leave', 'Sick Leave', 'Paid Leave', 'Work From Home', 'Half Day']
  
  const columns = [
    { key: 'type', label: 'Leave Type', sortable: true },
    { key: 'from', label: 'From', sortable: true },
    { key: 'to', label: 'To', sortable: true },
    { key: 'days', label: 'Days', sortable: true },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (value) => (
        <span style={{ 
          padding: '0.25rem 0.5rem', 
          borderRadius: '4px', 
          backgroundColor: value === 'Approved' ? '#d4edda' : value === 'Rejected' ? '#f8d7da' : '#fff3cd',
          color: value === 'Approved' ? '#155724' : value === 'Rejected' ? '#721c24' : '#856404'
        }}>
          {value}
        </span>
      )
    },
    {
      key: 'id',
      label: 'Actions',
      render: (value, row) => (
        row.status === 'Pending' && (
          <button 
            className="dash-btn dash-btn-secondary" 
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
            onClick={() => handleCancelLeave(value)}
          >
            Cancel
          </button>
        )
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Leave Management</h1></div>
      
      {error && (
        <div className="dash-card" style={{ backgroundColor: '#fee', borderLeftColor: '#dc3545' }}>
          <p style={{ color: '#dc3545' }}>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card" style={{ backgroundColor: '#efe', borderLeftColor: '#28a745' }}>
          <p style={{ color: '#28a745' }}>{success}</p>
        </div>
      )}

      <div className="dash-card">
        <h3 className="dash-card-title">Leave Balance</h3>
        <div className="dash-grid dash-grid-3">
          {leaveTypes.map((type) => (
            <div className="dash-summary-card" key={type}>
              <h4 className="dash-summary-title">{type}</h4>
              <p className="dash-summary-value">{calculateLeaveBalance(type)}</p>
              <span className="dash-summary-label">Remaining</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Apply Leave</h3>
        <div className="dash-grid dash-grid-2">
          <label>
            Type
            <select 
              className="dash-filter-select" 
              value={request.type} 
              onChange={(event) => setRequest((prev) => ({ ...prev, type: event.target.value }))}
            >
              {leaveTypes.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>
            From
            <input 
              type="date" 
              className="dash-filter-input" 
              value={request.fromDate} 
              onChange={(event) => setRequest((prev) => ({ ...prev, fromDate: event.target.value }))} 
            />
          </label>
          <label>
            To
            <input 
              type="date" 
              className="dash-filter-input" 
              value={request.toDate} 
              onChange={(event) => setRequest((prev) => ({ ...prev, toDate: event.target.value }))} 
            />
          </label>
          <label>
            Reason
            <input 
              className="dash-filter-input" 
              value={request.reason} 
              onChange={(event) => setRequest((prev) => ({ ...prev, reason: event.target.value }))} 
            />
          </label>
        </div>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
          <button 
            className="dash-btn dash-btn-primary"
            onClick={handleSubmitLeave}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Leave Request'}
          </button>
          <button 
            className="dash-btn dash-btn-secondary"
            onClick={() => setRequest({ type: 'Casual Leave', fromDate: '', toDate: '', reason: '' })}
          >
            Clear Form
          </button>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Leave History & Status Tracking</h3>
        {loading ? (
          <p>Loading leave history...</p>
        ) : (
          <DataTable columns={columns} data={leaveHistory} searchable={false} pageSize={8} />
        )}
      </div>
    </DashboardLayout>
  )
}

export default LeavePage
