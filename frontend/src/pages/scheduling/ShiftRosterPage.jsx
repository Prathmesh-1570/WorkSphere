import { useEffect, useMemo, useState } from 'react'
import { FiCalendar, FiClock, FiEdit3, FiPlus, FiTrash2, FiUsers } from 'react-icons/fi'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { useAuth } from '../../hooks/useAuth'
import { normalizeRole, ROLE_IDS, ROLE_LABELS } from '../../utils/role'
import { getAdminDepartments, getAdminEmployees } from '../../services/adminService'
import { getManagerDepartments, getManagerTeam } from '../../services/managerService'
import {
  createShiftRosterEntry,
  deleteShiftRosterEntry,
  getShiftRoster,
  updateShiftRosterEntry
} from '../../services/shiftRosterService'

const SHIFT_TIME_BY_TYPE = {
  Morning: { startTime: '08:00', endTime: '16:00' },
  Evening: { startTime: '14:00', endTime: '22:00' },
  Night: { startTime: '22:00', endTime: '06:00' },
  Flexible: { startTime: '10:00', endTime: '18:00' }
}

const STATUS_OPTIONS = ['Scheduled', 'Confirmed', 'Completed', 'Off Day']

const INITIAL_FORM = {
  employeeId: '',
  employeeName: '',
  employeeEmail: '',
  department: 'General',
  date: new Date().toISOString().slice(0, 10),
  shiftType: 'Morning',
  startTime: '08:00',
  endTime: '16:00',
  status: 'Scheduled',
  notes: ''
}

const ASSIGNMENT_SCOPE = {
  SINGLE: 'single',
  DEPARTMENT: 'department'
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase()
}

function statusBadgeType(status) {
  const normalized = normalizeText(status)
  if (normalized === 'completed') return 'success'
  if (normalized === 'confirmed') return 'warning'
  if (normalized === 'off day') return 'default'
  return 'primary'
}

function normalizeDepartmentOption(department, index) {
  const id = String(department?.id || department?.departmentId || department?.code || `department-${index}`)
  const name = String(department?.name || department?.departmentName || department?.title || 'General')
  return { id, name }
}

function normalizeEmployeeOption(employee, index) {
  const id = String(employee?.id || employee?.employeeId || employee?.userId || `employee-${index}`)
  const name = String(employee?.name || employee?.fullName || employee?.employeeName || employee?.email || 'Unknown Employee')
  const email = String(employee?.email || employee?.workEmail || '')
  const department = String(employee?.department || employee?.departmentName || employee?.departmentId || 'General')
  return { id, name, email, department }
}

function ShiftRosterPage() {
  const { auth } = useAuth()
  const user = auth?.user || null
  const companyId = user?.companyId || user?.companyCode || 'CORP-001'
  const role = normalizeRole(user?.role)
  const roleLabel = ROLE_LABELS[role] || 'Employee'
  const isAdmin = role === ROLE_IDS.ADMIN
  const isManager = role === ROLE_IDS.MANAGER
  const canCreate = isAdmin || isManager
  const canEdit = isAdmin || isManager
  const canDelete = isAdmin

  const [roster, setRoster] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [shiftFilter, setShiftFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingShift, setEditingShift] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [assignmentScope, setAssignmentScope] = useState(ASSIGNMENT_SCOPE.SINGLE)
  const [availableEmployees, setAvailableEmployees] = useState([])
  const [availableDepartments, setAvailableDepartments] = useState([])

  useEffect(() => {
    let mounted = true
    async function loadRoster() {
      try {
        setLoading(true)
        setError('')
        const data = await getShiftRoster({ role, user })
        if (!mounted) return
        setRoster(Array.isArray(data) ? data : [])
      } catch (loadError) {
        if (!mounted) return
        setRoster([])
        setError(loadError?.message || 'Unable to load shift roster right now.')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadRoster()
    return () => {
      mounted = false
    }
  }, [role, user])

  useEffect(() => {
    if (!canCreate) {
      setAvailableEmployees([])
      setAvailableDepartments([])
      return
    }

    let mounted = true

    async function loadAssignableOptions() {
      try {
        const [employeesData, departmentsData] = isAdmin
          ? await Promise.all([
              getAdminEmployees(companyId).catch(() => []),
              getAdminDepartments(companyId).catch(() => [])
            ])
          : await Promise.all([
              getManagerTeam().catch(() => []),
              getManagerDepartments().catch(() => [])
            ])

        if (!mounted) return

        const nextEmployees = (Array.isArray(employeesData) ? employeesData : []).map(normalizeEmployeeOption)
        const nextDepartments = (Array.isArray(departmentsData) ? departmentsData : []).map(normalizeDepartmentOption)

        setAvailableEmployees(nextEmployees)
        setAvailableDepartments(nextDepartments)
      } catch {
        if (!mounted) return
        setAvailableEmployees([])
        setAvailableDepartments([])
      }
    }

    loadAssignableOptions()
    return () => {
      mounted = false
    }
  }, [canCreate, companyId, isAdmin])

  const employeeOptions = useMemo(() => {
    if (!editingShift || !editingShift.employeeName) return availableEmployees
    const exists = availableEmployees.some((item) => String(item.id) === String(form.employeeId))
    if (exists || !form.employeeId) return availableEmployees

    return [
      {
        id: form.employeeId,
        name: form.employeeName || 'Current Employee',
        email: form.employeeEmail || '',
        department: form.department || 'General'
      },
      ...availableEmployees
    ]
  }, [availableEmployees, editingShift, form.department, form.employeeEmail, form.employeeId, form.employeeName])

  const departmentOptions = useMemo(() => {
    if (!editingShift || !form.department) return availableDepartments
    const exists = availableDepartments.some((item) => item.name === form.department || item.id === form.department)
    if (exists) return availableDepartments
    return [{ id: form.department, name: form.department }, ...availableDepartments]
  }, [availableDepartments, editingShift, form.department])

  const departmentEmployeeCount = useMemo(() => {
    if (!form.department) return 0
    return employeeOptions.filter((employee) => employee.department === form.department).length
  }, [employeeOptions, form.department])

  const filteredRoster = useMemo(() => {
    return roster.filter((entry) => {
      const byShift = shiftFilter === 'ALL' || entry.shiftType === shiftFilter
      const byDate = !dateFilter || String(entry.date || '').startsWith(dateFilter)
      return byShift && byDate
    })
  }, [roster, shiftFilter, dateFilter])

  const summary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const total = filteredRoster.length
    const todayCount = filteredRoster.filter((entry) => entry.date === today).length
    const confirmed = filteredRoster.filter((entry) => normalizeText(entry.status) === 'confirmed').length
    const completionRate = total > 0 ? Math.round((confirmed / total) * 100) : 0
    return { total, todayCount, confirmed, completionRate }
  }, [filteredRoster])

  const openCreateModal = () => {
    setEditingShift(null)
    setAssignmentScope(ASSIGNMENT_SCOPE.SINGLE)
    setForm({
      ...INITIAL_FORM,
      department: isManager ? '' : availableDepartments[0]?.name || INITIAL_FORM.department
    })
    setModalOpen(true)
  }

  const openEditModal = (entry) => {
    setEditingShift(entry)
    setAssignmentScope(ASSIGNMENT_SCOPE.SINGLE)
    setForm({
      employeeId: entry.employeeId || '',
      employeeName: entry.employeeName || '',
      employeeEmail: entry.employeeEmail || '',
      department: entry.department || 'General',
      date: entry.date || new Date().toISOString().slice(0, 10),
      shiftType: entry.shiftType || 'Morning',
      startTime: entry.startTime || '08:00',
      endTime: entry.endTime || '16:00',
      status: entry.status || 'Scheduled',
      notes: entry.notes || ''
    })
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setModalOpen(false)
    setEditingShift(null)
    setAssignmentScope(ASSIGNMENT_SCOPE.SINGLE)
    setForm(INITIAL_FORM)
  }

  const onFormFieldChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => {
      if (name === 'employeeId') {
        const selected = employeeOptions.find((employee) => String(employee.id) === String(value))
        if (!selected) return { ...prev, employeeId: value }
        return {
          ...prev,
          employeeId: selected.id,
          employeeName: selected.name,
          employeeEmail: selected.email,
          department: selected.department || prev.department
        }
      }

      if (name === 'department') {
        if (isManager) {
          return prev
        }

        if (!isAdmin || assignmentScope !== ASSIGNMENT_SCOPE.DEPARTMENT) {
          return { ...prev, department: value }
        }

        return {
          ...prev,
          employeeId: '',
          employeeName: '',
          employeeEmail: '',
          department: value
        }
      }

      if (name !== 'shiftType') return { ...prev, [name]: value }
      const window = SHIFT_TIME_BY_TYPE[value] || SHIFT_TIME_BY_TYPE.Morning
      return {
        ...prev,
        shiftType: value,
        startTime: window.startTime,
        endTime: window.endTime
      }
    })
  }

  const handleSaveShift = async () => {
    const isDepartmentBulk = isAdmin && !editingShift && assignmentScope === ASSIGNMENT_SCOPE.DEPARTMENT
    const selectedEmployee = employeeOptions.find((employee) => String(employee.id) === String(form.employeeId))
    const resolvedDepartment = isDepartmentBulk
      ? form.department
      : selectedEmployee?.department || form.department || 'General'

    if (!isDepartmentBulk && (!form.employeeName.trim() || !form.employeeId.trim())) {
      setError('Please select an employee from available records before saving.')
      return
    }

    if (isDepartmentBulk && !form.department.trim()) {
      setError('Please select a department for bulk shift assignment.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingShift) {
        const updated = await updateShiftRosterEntry(editingShift.id, {
          ...form,
          department: resolvedDepartment,
          createdByRole: String(editingShift.createdByRole || role).toUpperCase()
        }, { role })
        setRoster((prev) => prev.map((entry) => (String(entry.id) === String(editingShift.id) ? updated : entry)))
        setSuccess('Shift updated successfully.')
      } else if (isDepartmentBulk) {
        const targetEmployees = employeeOptions.filter((employee) => employee.department === form.department)

        if (targetEmployees.length === 0) {
          setError(`No employees found in ${form.department} department.`)
          return
        }

        const payloads = targetEmployees.map((employee) => ({
          ...form,
          employeeId: employee.id,
          employeeName: employee.name,
          employeeEmail: employee.email,
          department: employee.department || form.department,
          createdByRole: String(role || ROLE_IDS.ADMIN).toUpperCase()
        }))

        const createdEntries = await Promise.all(
          payloads.map((payload) => createShiftRosterEntry(payload, { role }))
        )

        setRoster((prev) => [...createdEntries, ...prev])
        setSuccess(`Shift applied to ${createdEntries.length} employees in ${form.department}.`)
      } else {
        const created = await createShiftRosterEntry({
          ...form,
          department: resolvedDepartment,
          createdByRole: String(role || ROLE_IDS.EMPLOYEE).toUpperCase()
        }, { role })
        setRoster((prev) => [created, ...prev])
        setSuccess('Shift added to roster.')
      }

      closeModal()
    } catch (saveError) {
      setError(saveError?.message || 'Unable to save this shift.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteShift = async (entry) => {
    const confirmed = window.confirm(`Delete shift for ${entry.employeeName} on ${entry.date}?`)
    if (!confirmed) return

    try {
      setError('')
      setSuccess('')
      await deleteShiftRosterEntry(entry.id, { role })
      setRoster((prev) => prev.filter((item) => String(item.id) !== String(entry.id)))
      setSuccess('Shift deleted successfully.')
    } catch (deleteError) {
      setError(deleteError?.message || 'Unable to delete shift at the moment.')
    }
  }

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    {
      key: 'shiftType',
      label: 'Shift',
      sortable: true,
      render: (value, row) => (
        <div className="roster-shift-meta">
          <strong>{value}</strong>
          <small>{row.startTime} - {row.endTime}</small>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge text={value} type={statusBadgeType(value)} />
    },
    {
      key: 'createdByRole',
      label: 'Created By',
      sortable: true,
      render: (value) => <span className="roster-created-by">{value || 'SYSTEM'}</span>
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <div className="roster-actions-cell">
          {canEdit && (
            <button className="dash-btn dash-btn-secondary dash-btn-sm" onClick={() => openEditModal(row)}>
              <FiEdit3 /> Edit
            </button>
          )}
          {canDelete && (
            <button className="dash-btn dash-btn-secondary dash-btn-sm roster-delete-btn" onClick={() => handleDeleteShift(row)}>
              <FiTrash2 /> Delete
            </button>
          )}
          {!canEdit && !canDelete && <span className="roster-view-only">View</span>}
        </div>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Shift Roster</h1>
          <p className="dash-page-subtitle">{roleLabel} roster view with clean planning, coverage visibility, and role-based controls</p>
        </div>
        <div className="dash-page-actions">
          {canCreate && (
            <button className="dash-btn dash-btn-primary" onClick={openCreateModal}>
              <FiPlus /> Add Shift
            </button>
          )}
        </div>
      </div>

      {error ? <div className="dash-card roster-feedback roster-feedback-error">{error}</div> : null}
      {success ? <div className="dash-card roster-feedback roster-feedback-success">{success}</div> : null}

      <div className="dash-grid dash-grid-4 roster-summary-grid">
        <DashboardStatCard title="Total Shifts" value={summary.total} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Today" value={summary.todayCount} icon={FiCalendar} color="blue" />
        <DashboardStatCard title="Confirmed" value={summary.confirmed} icon={FiClock} color="green" />
        <DashboardStatCard title="Coverage" value={`${summary.completionRate}%`} icon={FiClock} color="orange" />
      </div>

      <div className="dash-card roster-filters-card">
        <div className="dash-filters-bar">
          <div className="dash-filters-list">
            <div className="dash-filter-item">
              <label className="dash-filter-label" htmlFor="shift-filter">Shift</label>
              <select id="shift-filter" className="dash-filter-select" value={shiftFilter} onChange={(event) => setShiftFilter(event.target.value)}>
                <option value="ALL">All</option>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            <div className="dash-filter-item">
              <label className="dash-filter-label" htmlFor="date-filter">Date</label>
              <input id="date-filter" className="dash-filter-input" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
            </div>
            {dateFilter && (
              <button className="dash-btn dash-btn-secondary dash-btn-sm" onClick={() => setDateFilter('')}>Clear date</button>
            )}
          </div>
        </div>
      </div>

      <div className="dash-card roster-table-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Roster Board</h3>
          <p className="roster-card-caption">{canEdit ? 'Create and update planned shifts in real time.' : 'Read-only view of your assigned shifts.'}</p>
        </div>

        {loading ? (
          <p>Loading shift roster...</p>
        ) : (
          <DataTable columns={columns} data={filteredRoster} searchable pageSize={8} />
        )}
      </div>

      <Modal
        title={editingShift ? 'Edit Shift Entry' : 'Create Shift Entry'}
        isOpen={modalOpen}
        onClose={closeModal}
        contentClassName="roster-modal"
      >
        {isAdmin && !editingShift ? (
          <div className="roster-scope-toggle" role="group" aria-label="Assignment scope">
            <button
              type="button"
              className={`dash-btn ${assignmentScope === ASSIGNMENT_SCOPE.SINGLE ? 'dash-btn-primary' : 'dash-btn-secondary'} dash-btn-sm`}
              onClick={() => setAssignmentScope(ASSIGNMENT_SCOPE.SINGLE)}
              disabled={saving}
            >
              Single Employee
            </button>
            <button
              type="button"
              className={`dash-btn ${assignmentScope === ASSIGNMENT_SCOPE.DEPARTMENT ? 'dash-btn-primary' : 'dash-btn-secondary'} dash-btn-sm`}
              onClick={() => setAssignmentScope(ASSIGNMENT_SCOPE.DEPARTMENT)}
              disabled={saving}
            >
              Entire Department
            </button>
          </div>
        ) : null}

        <div className="roster-form-grid">
          {!isAdmin || assignmentScope === ASSIGNMENT_SCOPE.SINGLE ? (
            <label>
              Employee
              <select name="employeeId" className="dash-filter-select" value={form.employeeId} onChange={onFormFieldChange} disabled={employeeOptions.length === 0}>
                <option value="">Select employee</option>
                {employeeOptions.map((employee) => (
                  <option key={employee.id} value={employee.id}>{employee.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Target Department
              <select name="department" className="dash-filter-select" value={form.department} onChange={onFormFieldChange}>
                <option value="">Select department</option>
                {departmentOptions.map((department) => (
                  <option key={department.id} value={department.name}>{department.name}</option>
                ))}
              </select>
              <small className="roster-department-hint">
                {form.department
                  ? `${departmentEmployeeCount} employees will receive this shift.`
                  : 'Choose a department to apply shift to all employees.'}
              </small>
            </label>
          )}
          {!isAdmin || assignmentScope === ASSIGNMENT_SCOPE.SINGLE ? (
            <>
              <label>
                Employee Name
                <input name="employeeName" className="dash-filter-input" value={form.employeeName} placeholder="Auto-filled from selected employee" readOnly />
              </label>
              <label>
                Employee Email
                <input name="employeeEmail" className="dash-filter-input" value={form.employeeEmail} placeholder="Auto-filled from selected employee" readOnly />
              </label>
            </>
          ) : null}
          {isManager ? (
            <label>
              Department
              <input
                className="dash-filter-input"
                value={form.department || 'Auto-filled from selected employee'}
                readOnly
              />
            </label>
          ) : (
            <label>
              Department
              <select name="department" className="dash-filter-select" value={form.department} onChange={onFormFieldChange} disabled={isAdmin && assignmentScope === ASSIGNMENT_SCOPE.DEPARTMENT}>
                <option value="">Select department</option>
                {departmentOptions.map((department) => (
                  <option key={department.id} value={department.name}>{department.name}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Shift Date
            <input name="date" type="date" className="dash-filter-input" value={form.date} onChange={onFormFieldChange} />
          </label>
          <label>
            Shift Type
            <select name="shiftType" className="dash-filter-select" value={form.shiftType} onChange={onFormFieldChange}>
              <option value="Morning">Morning</option>
              <option value="Evening">Evening</option>
              <option value="Night">Night</option>
              <option value="Flexible">Flexible</option>
            </select>
          </label>
          <label>
            Start Time
            <input name="startTime" type="time" className="dash-filter-input" value={form.startTime} onChange={onFormFieldChange} />
          </label>
          <label>
            End Time
            <input name="endTime" type="time" className="dash-filter-input" value={form.endTime} onChange={onFormFieldChange} />
          </label>
          <label>
            Status
            <select name="status" className="dash-filter-select" value={form.status} onChange={onFormFieldChange}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="roster-form-notes">
            Notes
            <textarea name="notes" className="dash-filter-input" value={form.notes} onChange={onFormFieldChange} rows={3} placeholder="Coverage details, handover instructions, etc." />
          </label>
        </div>

        <div className="roster-modal-actions">
          <button className="dash-btn dash-btn-secondary" onClick={closeModal} disabled={saving}>Cancel</button>
          <button className="dash-btn dash-btn-primary" onClick={handleSaveShift} disabled={saving}>
            {saving ? 'Saving...' : editingShift ? 'Save Changes' : 'Create Shift'}
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default ShiftRosterPage
