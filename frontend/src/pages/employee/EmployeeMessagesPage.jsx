import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { FiX, FiPlus, FiTrash2, FiMessageSquare } from 'react-icons/fi'
import { getEmployeeMessages, sendEmployeeMessage, deleteEmployeeMessage } from '../../services/messageService'
import '../../styles/messages-page.css'

function EmployeeMessagesPage() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ subject: '', message: '' })

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getEmployeeMessages()
      setMessages(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load messages:', err)
      setError(err.message)
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.subject || !formData.message) {
      setError('Please fill in all fields')
      return
    }

    try {
      setError(null)
      setSending(true)
      await sendEmployeeMessage({
        subject: formData.subject,
        message: formData.message
      })
      setSuccess('Message sent to your manager!')
      setFormData({ subject: '', message: '' })
      setShowForm(false)
      await loadMessages()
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
      await deleteEmployeeMessage(id)
      setSuccess('Message deleted successfully!')
      await loadMessages()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setFormData({ subject: '', message: '' })
  }

  const columns = [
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
            <p className="dash-page-subtitle">Send messages to your manager</p>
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
            <h3 className="form-title">Send Message to Manager</h3>
            <form onSubmit={handleSubmit} className="messages-form">
              <div className="form-group">
                <label>To</label>
                <div style={{ padding: '12px 14px', background: '#f3f4f6', borderRadius: 'var(--radius-md)', color: '#6b7280' }}>
                  Your Manager
                </div>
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
              <p>No messages sent yet. Start messaging your manager!</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default EmployeeMessagesPage
