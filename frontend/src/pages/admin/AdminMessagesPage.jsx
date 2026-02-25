import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { FiX, FiPlus, FiTrash2, FiMessageSquare } from 'react-icons/fi'
import { getAdminMessages, sendAdminMessage, deleteAdminMessage, getAdminRecipients } from '../../services/messageService'
import '../../styles/messages-page.css'

function AdminMessagesPage() {
  const [messages, setMessages] = useState([])
  const [recipients, setRecipients] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ receiver: '', subject: '', message: '' })

  const getCompanyId = () => {
    const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
    const authParsed = authRaw ? JSON.parse(authRaw) : null
    return authParsed?.user?.companyId || 'default-company'
  }

  useEffect(() => {
    loadMessagesAndRecipients()
  }, [])

  const loadMessagesAndRecipients = async () => {
    try {
      setLoading(true)
      setError(null)
      const companyId = getCompanyId()
      const [messagesData, recipientsData] = await Promise.all([
        getAdminMessages(companyId),
        getAdminRecipients(companyId)
      ])
      setMessages(Array.isArray(messagesData) ? messagesData : [])
      setRecipients(Array.isArray(recipientsData) ? recipientsData : [])
    } catch (err) {
      console.error('Failed to load data:', err)
      setError(err.message)
      setMessages([])
      setRecipients([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.receiver || !formData.subject || !formData.message) {
      setError('Please fill in all fields')
      return
    }

    try {
      setError(null)
      setSending(true)
      const companyId = getCompanyId()
      await sendAdminMessage(companyId, {
        receiverId: formData.receiver,
        subject: formData.subject,
        message: formData.message
      })
      setSuccess('Message sent successfully!')
      setFormData({ receiver: '', subject: '', message: '' })
      setShowForm(false)
      await loadMessagesAndRecipients()
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return

    try {
      setError(null)
      const companyId = getCompanyId()
      await deleteAdminMessage(companyId, id)
      setSuccess('Message deleted successfully!')
      await loadMessagesAndRecipients()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setFormData({ receiver: '', subject: '', message: '' })
  }

  const columns = [
    { key: 'receiver', label: 'To', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    {
      key: 'message',
      label: 'Message',
      sortable: false,
      render: (val) => val?.length > 80 ? val.substring(0, 80) + '...' : val
    },
    { key: 'sentAt', label: 'Time', sortable: true },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, message) => (
        <button 
          className="btn-icon btn-delete" 
          onClick={() => handleDelete(message.id)} 
          title="Delete"
        >
          <FiTrash2 size={16} />
        </button>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="messages-container">
        <div className="dash-page-header messages-header">
          <div>
            <h1 className="dash-page-title">Messages</h1>
            <p className="dash-page-subtitle">Send messages to managers and employees</p>
          </div>
          <button 
            className="dash-btn dash-btn-primary" 
            onClick={() => setShowForm(!showForm)}
          >
            <FiPlus /> Send Message
          </button>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {showForm && (
          <div className="messages-form-card">
            <h3 className="form-title">Send New Message</h3>
            <form onSubmit={handleSubmit} className="messages-form">
              <div className="form-group">
                <label>Recipient</label>
                <select
                  value={formData.receiver}
                  onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
                  className="form-select"
                >
                  <option value="">Select recipient...</option>
                  {recipients.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  placeholder="Message subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Message</label>
                <textarea
                  placeholder="Type your message here..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="form-textarea"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-send" disabled={sending}>
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
                <button type="button" className="btn-cancel" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="messages-summary-grid">
          <div className="messages-summary-card">
            <h4 className="messages-summary-title">Total Messages</h4>
            <p className="messages-summary-value">{messages.length}</p>
            <span className="messages-summary-label">Sent messages</span>
          </div>
          <div className="messages-summary-card">
            <h4 className="messages-summary-title">Recipients</h4>
            <p className="messages-summary-value">{recipients.length}</p>
            <span className="messages-summary-label">Available recipients</span>
          </div>
        </div>

        <div className="messages-inbox-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">
              <FiMessageSquare style={{ marginRight: '8px' }} /> Message History
            </h3>
          </div>
          {loading ? (
            <p className="text-center">Loading messages...</p>
          ) : messages.length > 0 ? (
            <DataTable columns={columns} data={messages} searchable pageSize={10} />
          ) : (
            <div className="no-messages">
              <div className="no-messages-icon">📭</div>
              <p>No messages sent yet. Start by sending a message to your team!</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminMessagesPage
