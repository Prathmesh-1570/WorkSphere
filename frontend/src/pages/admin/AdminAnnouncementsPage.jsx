import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { FiBell, FiSearch, FiAlertCircle, FiMessageSquare } from 'react-icons/fi'
import { createAnnouncement, deleteAnnouncement, getAnnouncements, updateAnnouncement } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminAnnouncementsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  useEffect(() => {
    let mounted = true
    const loadAnnouncements = async () => {
      try {
        setLoading(true)
        const data = await getAnnouncements(companyId)
        if (mounted) setAnnouncements(Array.isArray(data) ? data : [])
      } catch (error) {
        if (mounted) setAnnouncements([])
        if (mounted) {
          setFeedback({
            type: 'error',
            message: error?.response?.data?.message || error?.message || 'Failed to load notifications.'
          })
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadAnnouncements()
    return () => { mounted = false }
  }, [companyId])

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    category: 'General'
  })

  const categories = ['All', 'General', 'Policy', 'System', 'Urgent']

  const filteredAnnouncements = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return announcements.filter((ann) => {
      const matchesCategory = activeCategory === 'All' || ann.category === activeCategory
      const matchesSearch = !term
        || ann.title?.toLowerCase().includes(term)
        || ann.message?.toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [announcements, activeCategory, searchTerm])

  const summary = useMemo(() => {
    const urgentCount = announcements.filter((ann) => ann.category === 'Urgent').length
    const policyCount = announcements.filter((ann) => ann.category === 'Policy').length
    const systemCount = announcements.filter((ann) => ann.category === 'System').length
    return {
      total: announcements.length,
      urgentCount,
      policyCount,
      systemCount,
      filtered: filteredAnnouncements.length
    }
  }, [announcements, filteredAnnouncements.length])

  const handleOpenModal = (ann = null) => {
    setFeedback({ type: '', message: '' })
    if (ann) {
      setFormData({
        title: ann.title || '',
        message: ann.message || '',
        category: ann.category || 'General'
      })
      setEditingId(ann.id || null)
    } else {
      setFormData({ title: '', message: '', category: 'General' })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ title: '', message: '', category: 'General' })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      setFeedback({ type: 'error', message: 'Title and message are required.' })
      return
    }

    try {
      setSaving(true)
      if (editingId) {
        const updated = await updateAnnouncement(companyId, editingId, {
          title: formData.title.trim(),
          message: formData.message.trim(),
          category: formData.category
        })
        setAnnouncements((prev) => prev.map((ann) => (ann.id === editingId ? updated : ann)))
        setFeedback({ type: 'success', message: 'Notification updated successfully.' })
      } else {
        const created = await createAnnouncement(companyId, {
          title: formData.title.trim(),
          message: formData.message.trim(),
          category: formData.category
        })
        setAnnouncements((prev) => [created, ...prev])
        setFeedback({ type: 'success', message: 'Notification posted successfully.' })
      }
      handleCloseModal()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to save notification.'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (annId) => {
    if (!window.confirm('Delete this notification?')) return
    try {
      setDeletingId(annId)
      await deleteAnnouncement(companyId, annId)
      setAnnouncements((prev) => prev.filter((ann) => ann.id !== annId))
      setFeedback({ type: 'success', message: 'Notification deleted successfully.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to delete notification.'
      })
    } finally {
      setDeletingId('')
    }
  }

  const getCategoryColor = (category) => {
    switch(category) {
      case 'Policy': return 'danger'
      case 'System': return 'primary'
      case 'General': return 'success'
      case 'Urgent': return 'warning'
      default: return 'secondary'
    }
  }

  const formatPostedAt = (value) => {
    if (!value) return 'N/A'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleString()
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Announcements</h1>
          <p className="dash-page-subtitle">Post and manage company-wide communications from one enhanced workspace</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <FiBell /> Post Announcement
          </button>
        </div>
      </div>

      {feedback.message ? <div className={`dash-card admin-announcements-feedback ${feedback.type === 'error' ? 'is-error' : 'is-success'}`}>{feedback.message}</div> : null}

      <div className="dash-grid dash-grid-4 admin-announcements-stats-grid">
        <div className="dash-stat-card admin-announcements-stat-card">
          <div className="admin-announcements-stat-icon"><FiBell /></div>
          <p className="dash-stat-title">Total Announcements</p>
          <p className="dash-stat-value">{summary.total}</p>
        </div>
        <div className="dash-stat-card admin-announcements-stat-card">
          <div className="admin-announcements-stat-icon"><FiAlertCircle /></div>
          <p className="dash-stat-title">Urgent</p>
          <p className="dash-stat-value">{summary.urgentCount}</p>
        </div>
        <div className="dash-stat-card admin-announcements-stat-card">
          <div className="admin-announcements-stat-icon"><FiMessageSquare /></div>
          <p className="dash-stat-title">Policy + System</p>
          <p className="dash-stat-value">{summary.policyCount + summary.systemCount}</p>
        </div>
        <div className="dash-stat-card admin-announcements-stat-card">
          <div className="admin-announcements-stat-icon"><FiSearch /></div>
          <p className="dash-stat-title">Filtered Results</p>
          <p className="dash-stat-value">{summary.filtered}</p>
        </div>
      </div>

      <div className="dash-card admin-announcements-toolbar-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Announcement Center</h3>
          <div className="dash-page-actions">
            <div className="dash-table-search">
              <FiSearch className="dash-search-icon" />
              <input
                className="dash-table-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search announcements"
              />
            </div>
          </div>
        </div>

        <div className="admin-announcements-category-row">
          {categories.map((category) => (
            <button
              key={category}
              className={`admin-announcements-category-btn ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="dash-card admin-announcements-list-card">
        {loading ? (
          <p>Loading announcements...</p>
        ) : filteredAnnouncements.length === 0 ? (
          <p>No announcements found.</p>
        ) : (
          <div className="admin-announcements-list">
            {filteredAnnouncements.map((ann) => (
              <div key={ann.id} className="dash-card admin-announcement-item-card">
                <div className="dash-card-header">
                  <div>
                    <h3 className="dash-card-title">{ann.title}</h3>
                    <p className="dash-text-muted">Posted: {formatPostedAt(ann.postedAt)}</p>
                  </div>
                  <Badge text={ann.category || 'General'} type={getCategoryColor(ann.category)} />
                </div>
                <p>{ann.message}</p>
                <div className="inline-actions admin-announcement-actions-row">
                  <button className="btn btn-secondary" onClick={() => handleOpenModal(ann)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(ann.id)} disabled={deletingId === ann.id}>
                    {deletingId === ann.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Announcement' : 'Post Announcement'}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="notification-title">Title</label>
            <input id="notification-title" type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="notification-message">Message</label>
            <textarea id="notification-message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows={4} />
          </div>
          <div className="form-field">
            <label htmlFor="notification-category">Category</label>
            <select id="notification-category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
              <option>General</option>
              <option>Policy</option>
              <option>System</option>
              <option>Urgent</option>
            </select>
          </div>
          <div className="inline-actions" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button className="btn btn-ghost" onClick={handleCloseModal} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
