import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { createRole, deleteRole, getAdminRoles, updateRole } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminRolesPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [roles, setRoles] = useState([])
  const [loadingRoles, setLoadingRoles] = useState(true)
  const [savingRole, setSavingRole] = useState(false)
  const [deletingRoleId, setDeletingRoleId] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  useEffect(() => {
    let mounted = true
    const loadRoles = async () => {
      try {
        setLoadingRoles(true)
        const data = await getAdminRoles(companyId)
        if (mounted) setRoles(Array.isArray(data) ? data : [])
      } catch (error) {
        if (mounted) setRoles([])
        if (mounted) {
          setFeedback({
            type: 'error',
            message: error?.response?.data?.message || error?.message || 'Failed to load roles.'
          })
        }
      } finally {
        if (mounted) setLoadingRoles(false)
      }
    }
    loadRoles()
    return () => { mounted = false }
  }, [companyId])

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  })

  const availablePermissions = [
    'view_all',
    'edit_all',
    'delete_all',
    'manage_roles',
    'manage_payroll',
    'manage_employees',
    'view_team',
    'approve_leave',
    'manage_tasks',
    'view_performance'
  ]

  const handleOpenModal = (role = null) => {
    setFeedback({ type: '', message: '' })
    if (role) {
      setFormData({
        name: role.name || '',
        description: role.description || '',
        permissions: Array.isArray(role.permissions) ? role.permissions : []
      })
      setEditingId(role.id || null)
    } else {
      setFormData({ name: '', description: '', permissions: [] })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ name: '', description: '', permissions: [] })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setFeedback({ type: 'error', message: 'Role name is required.' })
      return
    }

    try {
      setSavingRole(true)
      const payload = {
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        permissions: Array.isArray(formData.permissions) ? formData.permissions : []
      }

      if (editingId) {
        const updated = await updateRole(companyId, editingId, payload)
        setRoles((prev) => prev.map((item) => (item.id === editingId ? updated : item)))
        setFeedback({ type: 'success', message: 'Role updated successfully.' })
      } else {
        const created = await createRole(companyId, payload)
        setRoles((prev) => [created, ...prev])
        setFeedback({ type: 'success', message: 'Role created successfully.' })
      }
      handleCloseModal()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to save role.'
      })
    } finally {
      setSavingRole(false)
    }
  }

  const handleDelete = async (roleId) => {
    if (window.confirm('Are you sure?')) {
      try {
        setDeletingRoleId(roleId)
        await deleteRole(companyId, roleId)
        setRoles((prev) => prev.filter((role) => role.id !== roleId))
        setFeedback({ type: 'success', message: 'Role deleted successfully.' })
      } catch (error) {
        setFeedback({
          type: 'error',
          message: error?.response?.data?.message || error?.message || 'Failed to delete role.'
        })
      } finally {
        setDeletingRoleId('')
      }
    }
  }

  const togglePermission = (permission) => {
    setFormData({
      ...formData,
      permissions: formData.permissions.includes(permission)
        ? formData.permissions.filter(p => p !== permission)
        : [...formData.permissions, permission]
    })
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Roles & Permissions</h1>
        <p className="dash-page-subtitle">Create role definitions and control access with permission sets</p>
      </div>

      {feedback.message ? <div className="dash-card">{feedback.message}</div> : null}

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Role Directory</h3>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>Create Role</button>
        </div>

        {loadingRoles ? (
          <p>Loading roles...</p>
        ) : roles.length === 0 ? (
          <p>No roles created yet.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {roles.map((role) => (
              <div key={role.id || role.name} className="dash-card">
                <div className="dash-card-header">
                  <h3 className="dash-card-title">{role.name || 'Unnamed Role'}</h3>
                </div>
                <p>{role.description || 'No description provided.'}</p>
                <p><strong>Permissions:</strong> {role.permissions?.length || 0}</p>
                {Array.isArray(role.permissions) && role.permissions.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {role.permissions.map((permission) => (
                      <Badge key={`${role.id || role.name}-${permission}`} text={permission} type="secondary" />
                    ))}
                  </div>
                ) : null}
                <div className="inline-actions" style={{ marginTop: '1rem' }}>
                  <button className="btn btn-secondary" onClick={() => handleOpenModal(role)} disabled={deletingRoleId === role.id}>
                    Edit
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(role.id)} disabled={deletingRoleId === role.id}>
                    {deletingRoleId === role.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Role' : 'Create Role'} contentClassName="roles-modal-content">
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="role-name">Role Name</label>
            <input id="role-name" type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. HR Lead" />
          </div>
          <div className="form-field">
            <label htmlFor="role-description">Description</label>
            <textarea id="role-description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} placeholder="Describe this role" />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="role-permissions-grid">Assign Permissions</label>
            <div id="role-permissions-grid" className="role-permissions-grid">
              {availablePermissions.map((perm) => (
                <label key={perm} className="role-permission-option">
                  <input type="checkbox" checked={formData.permissions.includes(perm)} onChange={() => togglePermission(perm)} />
                  <span>{perm.replaceAll('_', ' ')}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="inline-actions form-full-width" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleSave} disabled={savingRole}>
              {savingRole ? 'Saving...' : 'Save'}
            </button>
            <button className="btn btn-ghost" onClick={handleCloseModal} disabled={savingRole}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
