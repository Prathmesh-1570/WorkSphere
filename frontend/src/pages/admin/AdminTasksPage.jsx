import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { createAdminTask, getAdminTasks } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminTasksPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [tasks, setTasks] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('All')
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    status: 'Pending',
    dueDate: '',
    owner: ''
  })

  useEffect(() => {
    let mounted = true
    const loadTasks = async () => {
      try {
        const data = await getAdminTasks(companyId)
        if (mounted) setTasks(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setTasks([])
      }
    }
    loadTasks()
    return () => { mounted = false }
  }, [companyId])

  const filteredTasks = useMemo(() => {
    return tasks.filter(task =>
      filterStatus === 'All' || task.status === filterStatus
    )
  }, [tasks, filterStatus])

  const handleOpenModal = (task = null) => {
    if (task) {
      setFormData(task)
      setEditingId(task.id)
    } else {
      setFormData({ title: '', status: 'Pending', dueDate: '', owner: '' })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ title: '', status: 'Pending', dueDate: '', owner: '' })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.title) return
    if (editingId) {
      setTasks(tasks.map(t => t.id === editingId ? { ...t, ...formData } : t))
    } else {
      try {
        const created = await createAdminTask(companyId, formData)
        setTasks([created || { companyId, id: `TSK-${Date.now()}`, progress: 0, ...formData }, ...tasks])
      } catch {
        setTasks([{ companyId, id: `TSK-${Date.now()}`, progress: 0, ...formData }, ...tasks])
      }
    }
    handleCloseModal()
  }

  const handleDelete = (taskId) => {
    if (window.confirm('Are you sure?')) {
      setTasks(tasks.filter(t => t.id !== taskId))
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return 'success'
      case 'In Progress': return 'warning'
      case 'Pending': return 'secondary'
      default: return 'primary'
    }
  }

  const columns = [
    { key: 'title', label: 'Title', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (val) => <Badge text={val} type={getStatusColor(val)} /> },
    { key: 'dueDate', label: 'Due Date', sortable: true },
    { key: 'owner', label: 'Owner', sortable: true },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => handleOpenModal(row)} style={{ padding: '4px 8px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
          <button onClick={() => handleDelete(row.id)} style={{ padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Delete</button>
        </div>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Task Management</h1>
        <p className="dash-page-subtitle">Manage company tasks and projects</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }}>
            <option>All</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <button onClick={() => handleOpenModal()} style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add</button>
        </div>
        <DataTable columns={columns} data={filteredTasks} />
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Task' : 'Add Task'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div><label style={{ fontWeight: 'bold' }}>Task Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Due Date</label><input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Owner</label><input type="text" value={formData.owner} onChange={(e) => setFormData({ ...formData, owner: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Status</label><select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleSave} style={{ flex: 1, padding: '10px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
            <button onClick={handleCloseModal} style={{ flex: 1, padding: '10px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
