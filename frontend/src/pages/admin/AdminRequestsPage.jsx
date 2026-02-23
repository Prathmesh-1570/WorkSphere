import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { approveRequest, getAdminRequests } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminRequestsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [requests, setRequests] = useState([])
  const [filterType, setFilterType] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  useEffect(() => {
    let mounted = true
    const loadRequests = async () => {
      try {
        const data = await getAdminRequests(companyId)
        if (mounted) setRequests(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setRequests([])
      }
    }
    loadRequests()
    return () => { mounted = false }
  }, [companyId])

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const typeMatch = filterType === 'All' || req.type === filterType
      const statusMatch = filterStatus === 'All' || req.status === filterStatus
      return typeMatch && statusMatch
    })
  }, [requests, filterType, filterStatus])

  const handleApprove = async (requestId) => {
    try {
      await approveRequest(companyId, requestId)
    } catch {
      // keep local optimistic update
    }
    setRequests(requests.map(req => req.id === requestId ? { ...req, status: 'Approved' } : req))
  }

  const handleReject = (requestId) => {
    setRequests(requests.map(req => req.id === requestId ? { ...req, status: 'Rejected' } : req))
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return 'success'
      case 'Rejected': return 'danger'
      case 'Pending': return 'warning'
      default: return 'primary'
    }
  }

  const requestTypes = ['All Types', ...new Set(requests.map(r => r.type))]

  const columns = [
    { key: 'id', label: 'Request ID', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'employeeId', label: 'Employee', sortable: true },
    { key: 'details', label: 'Details', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, render: (val) => val ? `$${val.toLocaleString()}` : '-' },
    { key: 'status', label: 'Status', sortable: true, render: (val) => <Badge text={val} type={getStatusColor(val)} /> },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '4px' }}>
          {row.status === 'Pending' && (
            <>
              <button onClick={() => handleApprove(row.id)} style={{ padding: '4px 8px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}>Approve</button>
              <button onClick={() => handleReject(row.id)} style={{ padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}>Reject</button>
            </>
          )}
        </div>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Request Management</h1>
        <p className="dash-page-subtitle">Manage employee requests and approvals</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value === 'All Types' ? 'All' : e.target.value)} style={{ padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }}>
            {requestTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }}>
            <option>All</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>
        <DataTable columns={columns} data={filteredRequests} />
      </div>
    </DashboardLayout>
  )
}
