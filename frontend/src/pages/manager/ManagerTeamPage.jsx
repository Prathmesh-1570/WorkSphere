import { useMemo, useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import { FiUsers, FiBriefcase, FiTrendingUp, FiUserCheck, FiSearch } from 'react-icons/fi'
import { addManagerTeamMember, getManagerTeam, getManagerTeamMember } from '../../services/managerService'
import '../../styles/manager-team-page.css'

function ManagerTeamPage() {
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    active: true
  })

  useEffect(() => {
    loadTeam()
  }, [])

  useEffect(() => {
    if (!team.length) {
      setSelected(null)
      return
    }

    if (!selected) {
      setSelected(team[0])
      return
    }

    const isStillInTeam = team.some((member) => String(member.id) === String(selected.id))
    if (!isStillInTeam) setSelected(team[0])
  }, [team, selected])

  const loadTeam = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getManagerTeam()
      const normalized = Array.isArray(data) ? data : []
      setTeam(normalized)
      if (normalized.length > 0) setSelected(normalized[0])
    } catch (err) {
      console.error('Failed to load team:', err)
      setTeam([])
      setSelected(null)
      setError(err?.response?.data?.message || err?.message || 'Failed to load team members.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      active: true
    })
  }

  const openAddModal = () => {
    setError('')
    resetForm()
    setShowAddModal(true)
  }

  const closeAddModal = () => {
    setShowAddModal(false)
    setSaving(false)
  }

  const handleAddMember = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Name, email, and password are required to add a team member.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const created = await addManagerTeamMember({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        active: form.active
      })

      if (created) {
        setTeam((prev) => [created, ...prev])
        setSelected(created)
      }
      closeAddModal()
      resetForm()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to add team member.')
    } finally {
      setSaving(false)
    }
  }

  const handleNameInputChange = (value) => {
    const sanitized = value.replace(/[^a-zA-Z\s'-]/g, '')
    setForm((prev) => ({ ...prev, name: sanitized }))
  }

  const handleSelect = async (row) => {
    setSelected(row)
    if (!row?.id) return
    try {
      setDetailLoading(true)
      const details = await getManagerTeamMember(row.id)
      if (details) setSelected((prev) => ({ ...prev, ...details }))
    } catch (err) {
      console.error('Failed to load team member details:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  const rows = useMemo(() => {
    return team.filter((item) => {
      const q = search.toLowerCase()
      const departmentValue = item.department || item.departmentId
      const matchesSearch = !q || [item.name, item.email, item.phone, item.role, item.roleId, departmentValue]
        .some((value) => value?.toLowerCase().includes(q))
      return matchesSearch
    })
  }, [team, search])

  const stats = useMemo(() => {
    const activeCount = team.filter((item) => (item.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length
    const departmentCount = new Set(team.map((item) => item.department || item.departmentId).filter(Boolean)).size
    const onLeaveCount = team.filter((item) => (item.attendanceToday || '').toLowerCase().includes('leave')).length
    return { activeCount, departmentCount, onLeaveCount }
  }, [team])

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      sortable: true,
      render: (value, row) => (
        <button
          className={`manager-team-member-btn ${String(selected?.id) === String(row?.id) ? 'active' : ''}`}
          onClick={() => handleSelect(row)}
        >
          <span className="manager-team-member-btn__name">{value || 'Unknown'}</span>
          <span className="manager-team-member-btn__meta">{row.email || 'No email available'}</span>
        </button>
      )
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (_, row) => row.department || row.departmentId || 'Unassigned'
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (_, row) => row.role || row.roleId || 'Employee'
    },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'attendanceToday',
      label: 'Today',
      sortable: true,
      render: (value) => {
        const type = value === 'Present' ? 'success' : value === 'Late' ? 'warning' : 'danger'
        return <Badge text={value || 'Absent'} type={type} />
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => {
        const normalized = (value || 'ACTIVE').toUpperCase()
        return <Badge text={normalized === 'ACTIVE' ? 'Active' : normalized} type={normalized === 'ACTIVE' ? 'success' : 'default'} />
      }
    }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Team Management</h1>
        </div>
        <div className="dash-card">
          <p>Loading team members...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-team-header">
        <div>
          <h1 className="dash-page-title">Team Management</h1>
          <p className="dash-page-subtitle">Modern team workspace with quick member preview, role visibility, and daily attendance context</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-primary" onClick={openAddModal}>Add Team Member</button>
        </div>
      </div>

      {error ? (
        <div className="dash-card">
          <p>{error}</p>
          <div className="inline-actions" style={{ marginTop: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={loadTeam}>Retry</button>
          </div>
        </div>
      ) : null}

      <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
        <DashboardStatCard title="Team Members" value={team.length} icon={FiUsers} color="primary" />
        <DashboardStatCard title="Active" value={stats.activeCount} icon={FiUserCheck} color="green" />
        <DashboardStatCard title="Departments" value={stats.departmentCount} icon={FiBriefcase} color="blue" />
        <DashboardStatCard title="On Leave" value={stats.onLeaveCount} icon={FiTrendingUp} color="orange" />
      </div>

      <div className="dash-card manager-team-toolbar-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Search and filters</h3>
        </div>
        <div className="toolbar manager-team-toolbar">
          <div className="manager-team-toolbar__search-wrap">
            <label htmlFor="team-search">Search team members</label>
            <div className="manager-team-toolbar__search-field">
              <FiSearch />
              <input id="team-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, role, phone or email" />
            </div>
          </div>
        </div>
      </div>

      <div className="dash-grid dash-grid-2 manager-team-main-grid">
        <div className="dash-card manager-team-list-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Team Members</h3></div>
          {loading ? <p>Loading team members...</p> : <DataTable columns={columns} data={rows} searchable={false} pageSize={8} />}
        </div>

        <div className="dash-card manager-team-preview-card">
          <div className="dash-card-header"><h3 className="dash-card-title">Current Employee Preview</h3></div>
          {selected ? (
            <div className="list-stack manager-team-preview">
              <div className="manager-team-preview__identity">
                <div className="manager-team-preview__avatar">{String(selected.name || 'U').charAt(0).toUpperCase()}</div>
                <div className="manager-team-preview__identity-text">
                  <strong>{selected.name || 'Unknown'}</strong>
                  <small>{selected.role || selected.roleId || 'Employee'} • {selected.department || selected.departmentId || 'Unassigned'}</small>
                </div>
              </div>
              <div className="list-item"><span>Department</span><strong>{selected.department || selected.departmentId || 'Unassigned'}</strong></div>
              <div className="list-item"><span>Role</span><strong>{selected.role || selected.roleId || 'Employee'}</strong></div>
              <div className="list-item"><span>Email</span><strong>{selected.email || 'N/A'}</strong></div>
              <div className="list-item"><span>Phone</span><strong>{selected.phone || 'N/A'}</strong></div>
              <div className="list-item"><span>Leave Balance</span><strong>{selected.leaveBalance ?? 'N/A'} {selected.leaveBalance !== undefined ? 'days' : ''}</strong></div>
              <div className="list-item"><span>Today</span><strong>{selected.attendanceToday || 'N/A'}</strong></div>
              {detailLoading ? <div className="list-item"><small>Loading profile details...</small></div> : null}
              <div className="list-item"><small>Manager cannot edit employee salary or company settings.</small></div>
            </div>
          ) : (
            <p>Select a team member to view the current employee profile preview.</p>
          )}
        </div>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={closeAddModal}
        title="Add Team Member"
      >
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="team-member-name">Full Name</label>
            <input id="team-member-name" value={form.name} onChange={(event) => handleNameInputChange(event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="team-member-email">Email</label>
            <input id="team-member-email" type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="team-member-phone">Phone</label>
            <input id="team-member-phone" value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="team-member-password">Password</label>
            <input id="team-member-password" type="password" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} />
          </div>
          <div className="form-field form-full-width">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" checked={form.active} onChange={(event) => setForm((prev) => ({ ...prev, active: event.target.checked }))} style={{ width: 'auto' }} />
              Active
            </label>
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleAddMember} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-ghost" onClick={closeAddModal} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default ManagerTeamPage
