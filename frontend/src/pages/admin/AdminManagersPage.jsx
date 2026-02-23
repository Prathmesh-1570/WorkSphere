import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { createManager, deleteManager, getAdminDepartments, getAdminManagers, updateManager } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminManagersPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [managers, setManagers] = useState([])
  const [departmentOptions, setDepartmentOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    permissions: [],
    password: ''
  })

  useEffect(() => {
    let mounted = true
    const loadManagers = async () => {
      try {
        const data = await getAdminManagers(companyId)
        if (mounted) setManagers(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setManagers([])
      }
    }
    loadManagers()
    return () => { mounted = false }
  }, [companyId])

  useEffect(() => {
    let mounted = true
    const loadDepartments = async () => {
      try {
        const data = await getAdminDepartments(companyId)
        if (mounted) setDepartmentOptions(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setDepartmentOptions([])
      }
    }
    loadDepartments()
    return () => { mounted = false }
  }, [companyId])

  const filteredManagers = useMemo(() => {
    return managers.filter(mgr =>
      mgr.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mgr.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [managers, searchTerm])

  const handleOpenModal = (mgr = null) => {
    const refreshDepartments = async () => {
      try {
        const data = await getAdminDepartments(companyId)
        setDepartmentOptions(Array.isArray(data) ? data : [])
      } catch {
        setDepartmentOptions([])
      }
    }
    refreshDepartments()

    if (mgr) {
      setFormData({ ...mgr, password: '' })
      setEditingId(mgr.id)
    } else {
      setFormData({ name: '', email: '', department: '', permissions: [], password: '' })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ name: '', email: '', department: '', permissions: [], password: '' })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.email || !formData.department) return
    if (!editingId && !formData.password) return
    if (editingId) {
      try {
        const updated = await updateManager(companyId, editingId, formData)
        setManagers(managers.map(mgr => mgr.id === editingId ? (updated || { ...mgr, ...formData }) : mgr))
      } catch (error) {
        window.alert(error?.message || 'Failed to update manager.')
        return
      }
    } else {
      try {
        const created = await createManager(companyId, formData)
        setManagers([created || { managerId: `MGR-${Date.now()}`, ...formData }, ...managers])
      } catch (error) {
        window.alert(error?.message || 'Failed to create manager.')
        return
      }
    }
    handleCloseModal()
  }

  const handleDelete = async (mgrId) => {
    if (window.confirm('Are you sure?')) {
      try {
        await deleteManager(companyId, mgrId)
      } catch {
        // keep optimistic removal
      }
      setManagers(managers.filter(mgr => mgr.id !== mgrId))
    }
  }


  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'teamMemberIds',
      label: 'Team Size',
      render: (val) => val?.length || 0
    },
    {
      key: 'active',
      label: 'Status',
      render: (val) => <Badge text={val ? 'Active' : 'Inactive'} type={val ? 'success' : 'warning'} />
    },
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
        <h1 className="dash-page-title">Manager Management</h1>
        <p className="dash-page-subtitle">Manage all company managers and their permissions</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1, padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }} />
          <button onClick={() => handleOpenModal()} style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add</button>
        </div>
        <DataTable columns={columns} data={filteredManagers} />
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Manager' : 'Add Manager'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div><label style={{ fontWeight: 'bold' }}>Full Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>Department</label><select value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}><option value="">Select</option>{departmentOptions.map((dept) => <option key={dept.id} value={dept.name}>{dept.name}</option>)}</select></div>
          <div><label style={{ fontWeight: 'bold' }}>{editingId ? 'Password (optional to change)' : 'Password'}</label><input type="password" value={formData.password || ''} onChange={(e) => setFormData({ ...formData, password: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleSave} style={{ flex: 1, padding: '10px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
            <button onClick={handleCloseModal} style={{ flex: 1, padding: '10px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
