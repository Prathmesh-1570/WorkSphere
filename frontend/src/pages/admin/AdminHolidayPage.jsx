import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { FiX, FiPlus, FiEdit2, FiTrash2, FiCalendar } from 'react-icons/fi'
import { getHolidays, createHoliday, updateHoliday, deleteHoliday } from '../../services/holidayService'
import '../../styles/admin-holiday-page.css'

function AdminHolidayPage() {
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ date: '', name: '' })

  const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const firstDay = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

  useEffect(() => {
    loadHolidays()
  }, [])

  const loadHolidays = async () => {
    try {
      setLoading(true)
      setError(null)
      const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
      const authParsed = authRaw ? JSON.parse(authRaw) : null
      const companyId = authParsed?.user?.companyId || 'default-company'

      const data = await getHolidays(companyId)
      setHolidays(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
      setHolidays([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.date || !formData.name) {
      setError('Please fill in all fields')
      return
    }

    try {
      setError(null)
      const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
      const authParsed = authRaw ? JSON.parse(authRaw) : null
      const companyId = authParsed?.user?.companyId || 'default-company'

      if (editingId) {
        await updateHoliday(companyId, editingId, formData)
        setSuccess('Holiday updated successfully!')
        setEditingId(null)
      } else {
        await createHoliday(companyId, formData)
        setSuccess('Holiday added successfully!')
      }

      setFormData({ date: '', name: '' })
      setShowForm(false)
      await loadHolidays()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (holiday) => {
    setFormData({ date: holiday.date, name: holiday.name })
    setEditingId(holiday.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this holiday?')) return

    try {
      setError(null)
      const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
      const authParsed = authRaw ? JSON.parse(authRaw) : null
      const companyId = authParsed?.user?.companyId || 'default-company'

      await deleteHoliday(companyId, id)
      setSuccess('Holiday deleted successfully!')
      await loadHolidays()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ date: '', name: '' })
  }

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'name', label: 'Holiday Name', sortable: true },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, holiday) => (
        <div className="action-buttons">
          <button className="btn-icon btn-edit" onClick={() => handleEdit(holiday)} title="Edit">
            <FiEdit2 size={16} />
          </button>
          <button className="btn-icon btn-delete" onClick={() => handleDelete(holiday.id)} title="Delete">
            <FiTrash2 size={16} />
          </button>
        </div>
      )
    }
  ]

  const calendarDays = []
  const currentDate = new Date()
  const days = daysInMonth(currentDate)
  const firstDayOfWeek = firstDay(currentDate)

  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null)
  }
  for (let i = 1; i <= days; i++) {
    calendarDays.push(i)
  }

  const isHolidayDate = (day) => {
    if (!day) return false
    const dateStr = `2026-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return holidays.some(h => h.date === dateStr)
  }

  const getHolidayName = (day) => {
    if (!day) return null
    const dateStr = `2026-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return holidays.find(h => h.date === dateStr)?.name
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="admin-holiday-container">
        <div className="dash-page-header admin-holiday-header">
          <div>
            <h1 className="dash-page-title">Holiday Management</h1>
            <p className="dash-page-subtitle">Create and manage company holidays</p>
          </div>
          <button className="dash-btn dash-btn-primary" onClick={() => setShowForm(!showForm)}>
            <FiPlus /> Add Holiday
          </button>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {showForm && (
          <div className="admin-holiday-form-card">
            <h3 className="form-title">{editingId ? 'Edit Holiday' : 'Add New Holiday'}</h3>
            <form onSubmit={handleSubmit} className="holiday-form">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Holiday Name</label>
                <input
                  type="text"
                  placeholder="e.g., New Year's Day"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-save">Save Holiday</button>
                <button type="button" className="btn-cancel" onClick={handleCancel}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-holiday-grid">
          <div className="holiday-calendar-section">
            <div className="dash-card holiday-calendar-card">
              <h3 className="dash-card-title calendar-title">
                <FiCalendar /> Holiday Calendar
              </h3>
              <div className="calendar-container">
                <div className="calendar-month">{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
                <div className="calendar-weekdays">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="weekday">{day}</div>
                  ))}
                </div>
                <div className="calendar-days">
                  {calendarDays.map((day, idx) => (
                    <div
                      key={idx}
                      className={`calendar-day ${day ? 'active' : ''} ${isHolidayDate(day) ? 'holiday' : ''}`}
                      title={getHolidayName(day) || ''}
                    >
                      {day}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="holiday-list-section">
            <div className="dash-card holiday-list-card">
              <h3 className="dash-card-title">All Holidays</h3>
              {loading ? (
                <p className="text-center">Loading holidays...</p>
              ) : holidays.length > 0 ? (
                <DataTable columns={columns} data={holidays} searchable pageSize={10} />
              ) : (
                <p className="text-center text-muted">No holidays added yet. Create one to get started!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminHolidayPage
