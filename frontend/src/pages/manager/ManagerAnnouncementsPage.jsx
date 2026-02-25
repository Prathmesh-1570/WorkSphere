import { useEffect, useState } from 'react'
import { FiBell, FiEdit3 } from 'react-icons/fi'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getManagerAnnouncements, createAnnouncement } from '../../services/managerService'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/manager-announcements-page.css'

function ManagerAnnouncementsPage() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [form, setForm] = useState({ title: '', category: 'General', message: '' })

  useEffect(() => {
    loadAnnouncements()
  }, [])

  const loadAnnouncements = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getManagerAnnouncements()
      setAnnouncements(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load announcements:', err)
      setError(err?.response?.data?.message || err?.message || 'Failed to load announcements')
      setAnnouncements([])
    } finally {
      setLoading(false)
    }
  }

  const managerId = user?.id || ''
  const announcementsWithSource = announcements.map((item) => ({
    ...item,
    postedByRole: item.postedByRole || 'ADMIN',
    source: (item.postedByRole || 'ADMIN') === 'MANAGER' ? 'Manager' : 'Admin',
    postedAt: item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'
  }))

  const receivedFromAdmin = announcementsWithSource.filter((item) => item.postedByRole !== 'MANAGER')
  const postedByManager = announcementsWithSource.filter((item) => item.postedByRole === 'MANAGER' && (!managerId || item.postedById === managerId))

  const columns = [
    {
      key: 'title',
      label: 'Title',
      sortable: true,
      render: (value, row) => (
        <div className="manager-announcement-title-cell">
          <strong>{value || 'Announcement'}</strong>
          <small>{row.category || 'General'}</small>
        </div>
      )
    },
    { key: 'source', label: 'Source', sortable: true },
    { key: 'postedAt', label: 'Posted At', sortable: true },
    {
      key: 'message',
      label: 'Message',
      sortable: false,
      render: (value) => <span className="manager-announcement-message-cell">{value || 'No message'}</span>
    }
  ]

  const handleSubmit = async () => {
    if (submitting) return
    if (!form.title || !form.message) {
      alert('Please fill in all fields')
      return
    }
    try {
      setSubmitting(true)
      setError(null)
      setSuccess(null)
      await createAnnouncement({
        title: form.title,
        category: form.category,
        message: form.message
      })
      await loadAnnouncements()
      setForm({ title: '', category: 'General', message: '' })
      setSuccess('Announcement posted successfully.')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Failed to create announcement:', err)
      setError(err?.response?.data?.message || err?.message || 'Failed to post announcement')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Announcements</h1>
        </div>
        <div className="dash-card">
          <p>Loading announcements...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-announcements-header">
        <div>
          <h1 className="dash-page-title">Announcements</h1>
          <p className="dash-page-subtitle">Modern communications center to publish team updates and track admin notices</p>
        </div>
      </div>

      {error && (
        <div className="dash-card manager-announcement-feedback is-error">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card manager-announcement-feedback is-success">
          <p>{success}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-2 manager-announcements-summary-grid">
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">From Admin</h4>
          <p className="dash-summary-value">{receivedFromAdmin.length}</p>
          <span className="dash-summary-label">Received announcements</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Posted by Me</h4>
          <p className="dash-summary-value">{postedByManager.length}</p>
          <span className="dash-summary-label">Manager announcements</span>
        </div>
      </div>

      <div className="dash-grid dash-grid-2 manager-announcements-table-grid">
        <div className="dash-card manager-announcements-table-card">
          <div className="dash-card-header"><h3 className="dash-card-title"><FiBell /> Received from admin</h3></div>
          <DataTable columns={columns} data={receivedFromAdmin} searchable pageSize={6} />
        </div>

        <div className="dash-card manager-announcements-table-card">
          <div className="dash-card-header"><h3 className="dash-card-title"><FiEdit3 /> Posted by me</h3></div>
          <DataTable columns={columns} data={postedByManager} searchable pageSize={6} />
        </div>
      </div>

      <div className="dash-card manager-announcements-compose-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Post announcement</h3></div>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="ann-title">Title</label>
            <input id="ann-title" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="ann-category">Category</label>
            <select id="ann-category" value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}>
              <option value="General">General</option>
              <option value="Important">Important</option>
              <option value="Meeting">Meeting</option>
              <option value="Update">Update</option>
            </select>
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="ann-message">Message</label>
            <textarea id="ann-message" value={form.message} onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))} placeholder="Enter announcement message" />
          </div>
          <div className="inline-actions form-full-width">
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Posting...' : 'Post'}</button>
            <button className="btn btn-ghost" onClick={() => setForm({ title: '', category: 'General', message: '' })}>Cancel</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerAnnouncementsPage
