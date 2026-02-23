import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import { createDepartment, deleteDepartment, getAdminDepartments, updateDepartment } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminDepartmentsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [departments, setDepartments] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerId: ''
  })

  useEffect(() => {
    let mounted = true
    const loadDepartments = async () => {
      try {
        const data = await getAdminDepartments(companyId)
        if (mounted) setDepartments(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setDepartments([])
      }
    }
    loadDepartments()
    return () => { mounted = false }
  }, [companyId])

  const filteredDepts = useMemo(() => {
    return departments.filter(dept =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [departments, searchTerm])

  const handleOpenModal = (dept = null) => {
    if (dept) {
      setFormData(dept)
      setEditingId(dept.id)
    } else {
      setFormData({ name: '', description: '', managerId: '' })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ name: '', description: '', managerId: '' })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.name) return
    if (editingId) {
      try {
        const updated = await updateDepartment(companyId, editingId, formData)
        setDepartments(departments.map(dept => dept.id === editingId ? (updated || { ...dept, ...formData }) : dept))
      } catch {
        setDepartments(departments.map(dept => dept.id === editingId ? { ...dept, ...formData } : dept))
      }
    } else {
      try {
        const created = await createDepartment(companyId, formData)
        setDepartments([created || { id: `DEPT-${Date.now()}`, companyId, ...formData }, ...departments])
      } catch {
        setDepartments([{ id: `DEPT-${Date.now()}`, companyId, ...formData }, ...departments])
      }
    }
    handleCloseModal()
  }

  const handleDelete = (deptId) => {
    if (window.confirm('Are you sure?')) {
      const runDelete = async () => {
        try {
          await deleteDepartment(companyId, deptId)
        } catch {
          // keep optimistic removal
        }
        setDepartments(departments.filter(dept => dept.id !== deptId))
      }
      runDelete()
    }
  }

  const columns = [
    { key: 'name', label: 'Department', sortable: true },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'managerId', label: 'Manager ID', sortable: true },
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
        <h1 className="dash-page-title">Department Management</h1>
        <p className="dash-page-subtitle">Manage all company departments</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1, padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }} />
          <button onClick={() => handleOpenModal()} style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add</button>
        </div>
        <DataTable columns={columns} data={filteredDepts} />
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Department' : 'Add Department'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div><label style={{ fontWeight: 'bold' }}>Department Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', minHeight: '60px' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Manager ID</label><input type="text" value={formData.managerId} onChange={(e) => setFormData({ ...formData, managerId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleSave} style={{ flex: 1, padding: '10px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
            <button onClick={handleCloseModal} style={{ flex: 1, padding: '10px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

