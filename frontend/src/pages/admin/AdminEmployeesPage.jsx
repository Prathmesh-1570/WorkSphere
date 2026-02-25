import { useEffect, useMemo, useState } from 'react'
import { FiBriefcase, FiGrid, FiStar, FiUsers, FiCheckCircle, FiUserPlus } from 'react-icons/fi'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import {
  createDepartment,
  createEmployee,
  createManager,
  deleteDepartment,
  deleteEmployee,
  deleteManager,
  getAdminDepartments,
  getAdminEmployees,
  getAdminManagers,
  updateDepartment,
  updateEmployee,
  updateManager
} from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

function normalizeSearch(value) {
  return String(value || '').toLowerCase()
}

function statusFromActive(active) {
  return active === false ? 'Inactive' : 'Active'
}

export default function AdminEmployeesPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'

  const [employees, setEmployees] = useState([])
  const [managers, setManagers] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  const [employeeSearch, setEmployeeSearch] = useState('')
  const [managerSearch, setManagerSearch] = useState('')
  const [departmentSearch, setDepartmentSearch] = useState('')
  const [activePanel, setActivePanel] = useState('employees')

  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const [saving, setSaving] = useState(false)
  const [deletingKey, setDeletingKey] = useState('')

  const [modalType, setModalType] = useState('')
  const [editingId, setEditingId] = useState('')

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    departmentId: '',
    managerId: '',
    password: '',
    active: true
  })

  const [managerForm, setManagerForm] = useState({
    name: '',
    email: '',
    department: '',
    password: '',
    active: true
  })

  const [departmentForm, setDepartmentForm] = useState({
    name: '',
    description: '',
    managerId: ''
  })

  useEffect(() => {
    let mounted = true

    const loadAll = async () => {
      try {
        setLoading(true)
        const [employeeRows, managerRows, departmentRows] = await Promise.all([
          getAdminEmployees(companyId),
          getAdminManagers(companyId),
          getAdminDepartments(companyId)
        ])

        if (!mounted) return
        setEmployees(Array.isArray(employeeRows) ? employeeRows : [])
        setManagers(Array.isArray(managerRows) ? managerRows : [])
        setDepartments(Array.isArray(departmentRows) ? departmentRows : [])
      } catch (error) {
        if (!mounted) return
        setEmployees([])
        setManagers([])
        setDepartments([])
        setFeedback({
          type: 'error',
          message: error?.response?.data?.message || error?.message || 'Failed to load workforce data.'
        })
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadAll()
    return () => {
      mounted = false
    }
  }, [companyId])

  const reloadManagers = async () => {
    const managerRows = await getAdminManagers(companyId)
    setManagers(Array.isArray(managerRows) ? managerRows : [])
  }

  const reloadEmployees = async () => {
    const employeeRows = await getAdminEmployees(companyId)
    setEmployees(Array.isArray(employeeRows) ? employeeRows : [])
  }

  const managerNameById = useMemo(() => {
    const map = new Map()
    managers.forEach((manager) => {
      if (manager?.id) {
        map.set(manager.id, manager.name || manager.email || manager.id)
      }
    })
    return map
  }, [managers])

  const departmentNameById = useMemo(() => {
    const map = new Map()
    departments.forEach((department) => {
      if (department?.id) {
        map.set(department.id, department.name || department.id)
      }
    })
    return map
  }, [departments])

  const filteredEmployees = useMemo(() => {
    const q = normalizeSearch(employeeSearch)
    if (!q) return employees
    return employees.filter((row) => {
      return normalizeSearch(row.name).includes(q)
        || normalizeSearch(row.email).includes(q)
        || normalizeSearch(row.department).includes(q)
    })
  }, [employees, employeeSearch])

  const filteredManagers = useMemo(() => {
    const q = normalizeSearch(managerSearch)
    if (!q) return managers
    return managers.filter((row) => {
      return normalizeSearch(row.name).includes(q)
        || normalizeSearch(row.email).includes(q)
        || normalizeSearch(row.department).includes(q)
    })
  }, [managers, managerSearch])

  const filteredDepartments = useMemo(() => {
    const q = normalizeSearch(departmentSearch)
    if (!q) return departments
    return departments.filter((row) => {
      return normalizeSearch(row.name).includes(q)
        || normalizeSearch(row.description).includes(q)
        || normalizeSearch(managerNameById.get(row.managerId)).includes(q)
    })
  }, [departments, departmentSearch, managerNameById])

  const activeEmployeesCount = useMemo(
    () => employees.filter((row) => row.active !== false).length,
    [employees]
  )

  const activeManagersCount = useMemo(
    () => managers.filter((row) => row.active !== false).length,
    [managers]
  )

  const activeWorkforceCount = activeEmployeesCount + activeManagersCount

  const closeModal = () => {
    setModalType('')
    setEditingId('')
    setSaving(false)
  }

  const openEmployeeModal = (row = null) => {
    setFeedback({ type: '', message: '' })
    if (row) {
      setEmployeeForm({
        name: row.name || '',
        email: row.email || '',
        departmentId: departments.find((department) => department.name === row.department)?.id || '',
        managerId: row.managerId || '',
        password: '',
        active: row.active !== false
      })
      setEditingId(row.id || '')
    } else {
      setEmployeeForm({
        name: '',
        email: '',
        departmentId: '',
        managerId: '',
        password: '',
        active: true
      })
      setEditingId('')
    }
    setModalType('employee')
  }

  const openManagerModal = (row = null) => {
    setFeedback({ type: '', message: '' })
    if (row) {
      setManagerForm({
        name: row.name || '',
        email: row.email || '',
        department: row.department || '',
        password: '',
        active: row.active !== false
      })
      setEditingId(row.id || '')
    } else {
      setManagerForm({
        name: '',
        email: '',
        department: '',
        password: '',
        active: true
      })
      setEditingId('')
    }
    setModalType('manager')
  }

  const openDepartmentModal = (row = null) => {
    setFeedback({ type: '', message: '' })
    if (row) {
      setDepartmentForm({
        name: row.name || '',
        description: row.description || '',
        managerId: row.managerId || ''
      })
      setEditingId(row.id || '')
    } else {
      setDepartmentForm({
        name: '',
        description: '',
        managerId: ''
      })
      setEditingId('')
    }
    setModalType('department')
  }

  const saveEmployee = async () => {
    if (!employeeForm.name.trim() || !employeeForm.email.trim() || !employeeForm.departmentId) {
      setFeedback({ type: 'error', message: 'Employee name, email, and department are required.' })
      return
    }
    if (!editingId && !employeeForm.password) {
      setFeedback({ type: 'error', message: 'Password is required when creating an employee.' })
      return
    }

    try {
      setSaving(true)
      const payload = {
        name: employeeForm.name.trim(),
        email: employeeForm.email.trim(),
        department: employeeForm.departmentId,
        managerId: employeeForm.managerId || departments.find((department) => department.id === employeeForm.departmentId)?.managerId || undefined,
        active: employeeForm.active,
        password: employeeForm.password || undefined
      }

      if (editingId) {
        const updated = await updateEmployee(companyId, editingId, payload)
        setEmployees((prev) => prev.map((row) => (row.id === editingId ? (updated || { ...row, ...payload }) : row)))
        await reloadManagers()
        setFeedback({ type: 'success', message: 'Employee updated successfully.' })
      } else {
        const created = await createEmployee(companyId, payload)
        setEmployees((prev) => [created, ...prev])
        const assignedManagerId = payload.managerId
        if (assignedManagerId) {
          setManagers((prev) => prev.map((manager) => {
            if (manager.id !== assignedManagerId) return manager
            const nextTeam = Array.isArray(manager.teamMemberIds) ? [...manager.teamMemberIds] : []
            const createdEmployeeId = created?.employeeId || created?.id
            if (createdEmployeeId && !nextTeam.includes(createdEmployeeId)) {
              nextTeam.push(createdEmployeeId)
            }
            return {
              ...manager,
              teamMemberIds: nextTeam
            }
          }))
        }
        await reloadManagers()
        setFeedback({ type: 'success', message: 'Employee created successfully.' })
      }
      closeModal()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to save employee.'
      })
    } finally {
      setSaving(false)
    }
  }

  const saveManager = async () => {
    if (!managerForm.name.trim() || !managerForm.email.trim() || !managerForm.department) {
      setFeedback({ type: 'error', message: 'Manager name, email, and department are required.' })
      return
    }
    if (!editingId && !managerForm.password) {
      setFeedback({ type: 'error', message: 'Password is required when creating a manager.' })
      return
    }

    try {
      setSaving(true)
      const payload = {
        name: managerForm.name.trim(),
        email: managerForm.email.trim(),
        department: managerForm.department,
        active: managerForm.active,
        password: managerForm.password || undefined
      }

      if (editingId) {
        const updated = await updateManager(companyId, editingId, payload)
        setManagers((prev) => prev.map((row) => (row.id === editingId ? (updated || { ...row, ...payload }) : row)))
        setFeedback({ type: 'success', message: 'Manager updated successfully.' })
      } else {
        const created = await createManager(companyId, payload)
        setManagers((prev) => [created, ...prev])
        setFeedback({ type: 'success', message: 'Manager created successfully.' })
      }
      closeModal()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to save manager.'
      })
    } finally {
      setSaving(false)
    }
  }

  const saveDepartment = async () => {
    if (!departmentForm.name.trim()) {
      setFeedback({ type: 'error', message: 'Department name is required.' })
      return
    }

    try {
      setSaving(true)
      const payload = {
        name: departmentForm.name.trim(),
        description: departmentForm.description?.trim() || '',
        managerId: departmentForm.managerId || ''
      }

      if (editingId) {
        const updated = await updateDepartment(companyId, editingId, payload)
        setDepartments((prev) => prev.map((row) => (row.id === editingId ? (updated || { ...row, ...payload }) : row)))
        setFeedback({ type: 'success', message: 'Department updated successfully.' })
        // Auto-refresh manager and employees when department manager is assigned
        await reloadManagers()
        await reloadEmployees()
      } else {
        const created = await createDepartment(companyId, payload)
        setDepartments((prev) => [created, ...prev])
        setFeedback({ type: 'success', message: 'Department created successfully.' })
      }
      closeModal()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to save department.'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Delete this employee?')) return
    try {
      setDeletingKey(`employee-${id}`)
      await deleteEmployee(companyId, id)
      setEmployees((prev) => prev.filter((row) => row.id !== id))
      await reloadManagers()
      setFeedback({ type: 'success', message: 'Employee deleted successfully.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to delete employee.'
      })
    } finally {
      setDeletingKey('')
    }
  }

  const handleDeleteManager = async (id) => {
    if (!window.confirm('Delete this manager?')) return
    try {
      setDeletingKey(`manager-${id}`)
      await deleteManager(companyId, id)
      setManagers((prev) => prev.filter((row) => row.id !== id))
      setFeedback({ type: 'success', message: 'Manager deleted successfully.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to delete manager.'
      })
    } finally {
      setDeletingKey('')
    }
  }

  const handleDeleteDepartment = async (id) => {
    if (!window.confirm('Delete this department?')) return
    try {
      setDeletingKey(`department-${id}`)
      await deleteDepartment(companyId, id)
      setDepartments((prev) => prev.filter((row) => row.id !== id))
      setFeedback({ type: 'success', message: 'Department deleted successfully.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to delete department.'
      })
    } finally {
      setDeletingKey('')
    }
  }

  const employeeColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'managerId',
      label: 'Manager',
      render: (value) => managerNameById.get(value) || 'Unassigned'
    },
    {
      key: 'active',
      label: 'Status',
      render: (value) => {
        const status = statusFromActive(value)
        return <Badge text={status} type={status === 'Active' ? 'success' : 'warning'} />
      }
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <button className="btn btn-secondary" onClick={() => openEmployeeModal(row)}>Edit</button>
          <button
            className="btn btn-danger"
            onClick={() => handleDeleteEmployee(row.id)}
            disabled={deletingKey === `employee-${row.id}`}
          >
            {deletingKey === `employee-${row.id}` ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )
    }
  ]

  const managerColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'teamMemberIds',
      label: 'Team Size',
      render: (value) => (Array.isArray(value) ? value.length : 0)
    },
    {
      key: 'active',
      label: 'Status',
      render: (value) => {
        const status = statusFromActive(value)
        return <Badge text={status} type={status === 'Active' ? 'success' : 'warning'} />
      }
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <button className="btn btn-secondary" onClick={() => openManagerModal(row)}>Edit</button>
          <button
            className="btn btn-danger"
            onClick={() => handleDeleteManager(row.id)}
            disabled={deletingKey === `manager-${row.id}`}
          >
            {deletingKey === `manager-${row.id}` ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )
    }
  ]

  const departmentColumns = [
    { key: 'name', label: 'Department', sortable: true },
    { key: 'description', label: 'Description', sortable: true },
    {
      key: 'managerId',
      label: 'Manager',
      render: (value) => managerNameById.get(value) || 'Unassigned'
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <button className="btn btn-secondary" onClick={() => openDepartmentModal(row)}>Edit</button>
          <button
            className="btn btn-danger"
            onClick={() => handleDeleteDepartment(row.id)}
            disabled={deletingKey === `department-${row.id}`}
          >
            {deletingKey === `department-${row.id}` ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Employee Management</h1>
          <p className="dash-page-subtitle">Manage employees, managers, and departments in one enhanced workspace</p>
        </div>
      </div>

      {feedback.message ? <div className={`dash-card admin-employees-feedback ${feedback.type === 'error' ? 'is-error' : 'is-success'}`}>{feedback.message}</div> : null}

      <div className="dash-grid dash-grid-4 admin-employees-stats-grid">
        <div className="dash-stat-card admin-employees-stat-card">
          <div className="admin-employees-stat-icon"><FiUsers /></div>
          <p className="dash-stat-title">Total Employees</p>
          <p className="dash-stat-value">{employees.length}</p>
        </div>
        <div className="dash-stat-card admin-employees-stat-card">
          <div className="admin-employees-stat-icon"><FiBriefcase /></div>
          <p className="dash-stat-title">Total Managers</p>
          <p className="dash-stat-value">{managers.length}</p>
        </div>
        <div className="dash-stat-card admin-employees-stat-card">
          <div className="admin-employees-stat-icon"><FiGrid /></div>
          <p className="dash-stat-title">Departments</p>
          <p className="dash-stat-value">{departments.length}</p>
        </div>
        <div className="dash-stat-card admin-employees-stat-card">
          <div className="admin-employees-stat-icon"><FiStar /></div>
          <p className="dash-stat-title">Active Workforce</p>
          <p className="dash-stat-value">{activeWorkforceCount}</p>
        </div>
      </div>

      <div className="dash-card admin-employees-toolbar-card">
        <div className="admin-employees-toolbar-row">
          <div className="admin-employees-segmented" role="tablist" aria-label="Workforce sections">
            <button
              type="button"
              className={`admin-segment-btn ${activePanel === 'employees' ? 'active' : ''}`}
              onClick={() => setActivePanel('employees')}
            >
              Employees
            </button>
            <button
              type="button"
              className={`admin-segment-btn ${activePanel === 'managers' ? 'active' : ''}`}
              onClick={() => setActivePanel('managers')}
            >
              Managers
            </button>
            <button
              type="button"
              className={`admin-segment-btn ${activePanel === 'departments' ? 'active' : ''}`}
              onClick={() => setActivePanel('departments')}
            >
              Departments
            </button>
          </div>
          <div className="admin-employees-quick-actions">
            <button className="btn btn-primary" onClick={() => openEmployeeModal()}><FiUserPlus /> Add Employee</button>
            <button className="btn btn-secondary" onClick={() => openManagerModal()}>Add Manager</button>
            <button className="btn btn-secondary" onClick={() => openDepartmentModal()}>Add Department</button>
          </div>
        </div>
        <div className="admin-employees-toolbar-meta">
          <span className="admin-employees-meta-pill"><FiCheckCircle /> Active Employees: {activeEmployeesCount}</span>
          <span className="admin-employees-meta-pill"><FiBriefcase /> Active Managers: {activeManagersCount}</span>
          <span className="admin-employees-meta-pill"><FiGrid /> Departments: {departments.length}</span>
        </div>
      </div>

      {activePanel === 'employees' && (
        <div className="dash-card admin-employees-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Employees <span className="admin-count-chip">{filteredEmployees.length}</span></h3>
            <div className="dash-page-actions">
              <div className="dash-table-search">
                <input
                  className="dash-table-search-input"
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  placeholder="Search employees"
                />
              </div>
              <button className="btn btn-primary" onClick={() => openEmployeeModal()}>Add Employee</button>
            </div>
          </div>
          {loading ? <p>Loading employees...</p> : <DataTable columns={employeeColumns} data={filteredEmployees} searchable={false} />}
        </div>
      )}

      {activePanel === 'managers' && (
        <div className="dash-card admin-employees-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Managers <span className="admin-count-chip">{filteredManagers.length}</span></h3>
            <div className="dash-page-actions">
              <div className="dash-table-search">
                <input
                  className="dash-table-search-input"
                  value={managerSearch}
                  onChange={(e) => setManagerSearch(e.target.value)}
                  placeholder="Search managers"
                />
              </div>
              <button className="btn btn-primary" onClick={() => openManagerModal()}>Add Manager</button>
            </div>
          </div>
          {loading ? <p>Loading managers...</p> : <DataTable columns={managerColumns} data={filteredManagers} searchable={false} />}
        </div>
      )}

      {activePanel === 'departments' && (
        <div className="dash-card admin-employees-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Departments <span className="admin-count-chip">{filteredDepartments.length}</span></h3>
            <div className="dash-page-actions">
              <div className="dash-table-search">
                <input
                  className="dash-table-search-input"
                  value={departmentSearch}
                  onChange={(e) => setDepartmentSearch(e.target.value)}
                  placeholder="Search departments"
                />
              </div>
              <button className="btn btn-primary" onClick={() => openDepartmentModal()}>Add Department</button>
            </div>
          </div>
          {loading ? <p>Loading departments...</p> : <DataTable columns={departmentColumns} data={filteredDepartments} searchable={false} />}
        </div>
      )}

      <Modal
        isOpen={modalType === 'employee'}
        onClose={closeModal}
        title={editingId ? 'Edit Employee' : 'Create Employee'}
      >
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="employee-name">Full Name</label>
            <input id="employee-name" value={employeeForm.name} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, name: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="employee-email">Email</label>
            <input id="employee-email" type="email" value={employeeForm.email} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, email: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="employee-department">Department</label>
            <select id="employee-department" value={employeeForm.departmentId} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, departmentId: e.target.value }))}>
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="employee-manager">Reporting Manager</label>
            <select id="employee-manager" value={employeeForm.managerId} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, managerId: e.target.value }))}>
              <option value="">Auto (from department)</option>
              {managers
                .filter((manager) => !employeeForm.departmentId || manager.department === departmentNameById.get(employeeForm.departmentId) || manager.department === employeeForm.departmentId)
                .map((manager) => (
                  <option key={manager.id} value={manager.id}>{manager.name || manager.email}</option>
                ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="employee-password">{editingId ? 'Password (optional)' : 'Password'}</label>
            <input id="employee-password" type="password" value={employeeForm.password} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, password: e.target.value }))} />
          </div>
          <div className="form-field form-full-width">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" checked={employeeForm.active} onChange={(e) => setEmployeeForm((prev) => ({ ...prev, active: e.target.checked }))} style={{ width: 'auto' }} />
              Active
            </label>
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={saveEmployee} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-ghost" onClick={closeModal} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modalType === 'manager'}
        onClose={closeModal}
        title={editingId ? 'Edit Manager' : 'Create Manager'}
      >
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="manager-name">Full Name</label>
            <input id="manager-name" value={managerForm.name} onChange={(e) => setManagerForm((prev) => ({ ...prev, name: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="manager-email">Email</label>
            <input id="manager-email" type="email" value={managerForm.email} onChange={(e) => setManagerForm((prev) => ({ ...prev, email: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="manager-department">Department</label>
            <select id="manager-department" value={managerForm.department} onChange={(e) => setManagerForm((prev) => ({ ...prev, department: e.target.value }))}>
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.name}>{department.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="manager-password">{editingId ? 'Password (optional)' : 'Password'}</label>
            <input id="manager-password" type="password" value={managerForm.password} onChange={(e) => setManagerForm((prev) => ({ ...prev, password: e.target.value }))} />
          </div>
          <div className="form-field form-full-width">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" checked={managerForm.active} onChange={(e) => setManagerForm((prev) => ({ ...prev, active: e.target.checked }))} style={{ width: 'auto' }} />
              Active
            </label>
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={saveManager} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-ghost" onClick={closeModal} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modalType === 'department'}
        onClose={closeModal}
        title={editingId ? 'Edit Department' : 'Create Department'}
      >
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="department-name">Department Name</label>
            <input id="department-name" value={departmentForm.name} onChange={(e) => setDepartmentForm((prev) => ({ ...prev, name: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="department-description">Description</label>
            <textarea id="department-description" rows={3} value={departmentForm.description} onChange={(e) => setDepartmentForm((prev) => ({ ...prev, description: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="department-manager">Department Manager</label>
            <select id="department-manager" value={departmentForm.managerId} onChange={(e) => setDepartmentForm((prev) => ({ ...prev, managerId: e.target.value }))}>
              <option value="">Unassigned</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>{manager.name || manager.email}</option>
              ))}
            </select>
          </div>
          <div className="inline-actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={saveDepartment} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-ghost" onClick={closeModal} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
