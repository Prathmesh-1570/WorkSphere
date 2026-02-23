import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { useApp } from '../../hooks/useApp'
import { getEmployeeAnnouncements } from '../../services/announcementService'

function AnnouncementsPage() {
  const { notifications } = useApp()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getEmployeeAnnouncements()
        setAnnouncements(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Failed to load employee announcements:', err)
        setError(err?.response?.data?.message || err?.message || 'Failed to load announcements')
        setAnnouncements([])
      } finally {
        setLoading(false)
      }
    }

    loadAnnouncements()
  }, [])

  const normalizedAnnouncements = useMemo(
    () =>
      announcements.map((item) => {
        const sourceRole = (item?.postedByRole || 'ADMIN').toUpperCase()
        const source = sourceRole === 'MANAGER' ? 'Manager' : 'Company/Admin'
        return {
          id: item?.id,
          title: item?.title || item?.message || 'Announcement',
          category: item?.category || 'General',
          date: item?.postedAt || '',
          message: item?.message || '',
          source,
          sourceRole
        }
      }),
    [announcements]
  )

  const managerAnnouncements = useMemo(
    () => normalizedAnnouncements.filter((item) => item.sourceRole === 'MANAGER'),
    [normalizedAnnouncements]
  )

  const companyAnnouncements = useMemo(
    () => normalizedAnnouncements.filter((item) => item.sourceRole !== 'MANAGER'),
    [normalizedAnnouncements]
  )

  const notificationRows = useMemo(
    () =>
      (notifications || []).map((item) => ({
        id: item.id,
        message: item.message,
        type: item.type || 'Info',
        time: item.date || ''
      })),
    [notifications]
  )

  const announcementCols = [
    { key: 'title', label: 'Announcement', sortable: false },
    { key: 'source', label: 'Source', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'message', label: 'Message', sortable: false }
  ]
  const notificationCols = [
    { key: 'message', label: 'Notification', sortable: false },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'time', label: 'Time', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Announcements & Notifications</h1>
          <p className="dash-page-subtitle">View updates from manager and company in one place</p>
        </div>
      </div>

      {error && (
        <div className="dash-card dash-feedback-card dash-feedback-error">
          <p>{error}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-2 employee-announcement-summary-grid">
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">From Manager</h4>
          <p className="dash-summary-value">{managerAnnouncements.length}</p>
          <span className="dash-summary-label">Team updates</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">From Company/Admin</h4>
          <p className="dash-summary-value">{companyAnnouncements.length}</p>
          <span className="dash-summary-label">Company-wide updates</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Manager Announcements</h3>
        </div>
        {loading ? (
          <p>Loading announcements...</p>
        ) : (
          <DataTable columns={announcementCols} data={managerAnnouncements} searchable={false} pageSize={8} />
        )}
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Company Announcements</h3>
        </div>
        {loading ? (
          <p>Loading announcements...</p>
        ) : (
          <DataTable columns={announcementCols} data={companyAnnouncements} searchable={false} pageSize={8} />
        )}
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Notification System</h3>
        </div>
        <DataTable columns={notificationCols} data={notificationRows} searchable={false} pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default AnnouncementsPage
