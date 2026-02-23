import { useEffect, useState, useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import { getAdminMessages, sendAdminMessage, getRecipientsList } from '../../services/adminService'

function AdminMessagesPage() {
  const [messages, setMessages] = useState([])
  const [recipients, setRecipients] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showSendForm, setShowSendForm] = useState(false)
  const [draft, setDraft] = useState({ receiver: '', subject: '', message: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [filterRole, setFilterRole] = useState('all')

  useEffect(() => {
    loadMessagesAndRecipients()
  }, [])

  const loadMessagesAndRecipients = async () => {
    try {
      setLoading(true)
      const [messagesData, recipientsData] = await Promise.all([
        getAdminMessages(),
        getRecipientsList()
      ])
      setMessages(Array.isArray(messagesData) ? messagesData : [])
      setRecipients(Array.isArray(recipientsData) ? recipientsData : [])
    } catch (err) {
      console.error('Failed to load data:', err)
      setMessages([])
      setRecipients([])
    } finally {
      setLoading(false)
    }
  }

  // Filter recipients by role
  const recipientOptions = useMemo(() => {
    if (!Array.isArray(recipients)) {
      return []
    }
    return recipients.filter(r => {
      if (filterRole === 'all') return true
      return r.role?.toUpperCase() === filterRole.toUpperCase()
    })
  }, [recipients, filterRole])

  const filteredMessages = useMemo(() => {
    if (filterRole === 'all') return messages
    return messages.filter(msg => {
      const sender = msg.sender || ''
      const receiver = msg.receiverId || ''
      return sender.toUpperCase().includes(filterRole.toUpperCase()) || 
             receiver.toUpperCase().includes(filterRole.toUpperCase())
    })
  }, [messages, filterRole])

  const columns = [
    { key: 'sender', label: 'From', sortable: true, render: (val) => val === 'ADMIN' ? 'Admin (Me)' : val },
    { key: 'receiverId', label: 'To', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'message', label: 'Message', sortable: false, render: (val) => val?.length > 100 ? val.substring(0, 100) + '...' : val },
    { key: 'sentAt', label: 'Time', sortable: true }
  ]

  const handleSendMessage = async () => {
    setError(null)
    if (!draft.receiver || !draft.subject || !draft.message) {
      setError('Please fill in all fields')
      return
    }
    try {
      setSending(true)
      await sendAdminMessage({
        receiverId: draft.receiver,
        subject: draft.subject,
        message: draft.message
      })
      setSuccess('Message sent successfully')
      setTimeout(() => setSuccess(null), 3000)
      await loadMessagesAndRecipients()
      setDraft({ receiver: '', subject: '', message: '' })
      setShowSendForm(false)
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to send message'
      setError(errorMessage)
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Messages</h1>
        </div>
        <div className="dash-card">
          <p>Loading messages...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Messages</h1>
          <p className="dash-page-subtitle">Send messages to managers and employees</p>
        </div>
        <Button 
          label="Send Message" 
          className="btn-primary"
          onClick={() => setShowSendForm(true)}
        />
      </div>

      {success && (
        <div className="dash-card success-card">
          <p>{success}</p>
        </div>
      )}

      {error && (
        <div className="dash-card error-card">
          <p>{error}</p>
        </div>
      )}

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Message History</h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <label htmlFor="filter-role">Filter by:</label>
            <select 
              id="filter-role"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '4px' }}
            >
              <option value="all">All</option>
              <option value="manager">Managers Only</option>
              <option value="employee">Employees Only</option>
            </select>
          </div>
        </div>
        {filteredMessages.length > 0 ? (
          <DataTable columns={columns} data={filteredMessages} searchable pageSize={10} />
        ) : (
          <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No messages yet</p>
        )}
      </div>

      <Modal 
        isOpen={showSendForm}
        title="Send Message"
        onClose={() => setShowSendForm(false)}
        size="md"
      >
        <div className="form-grid">
          <div className="form-field form-full-width">
            <label htmlFor="msg-to">To</label>
            <select 
              id="msg-to"
              value={draft.receiver} 
              onChange={(e) => setDraft((prev) => ({ ...prev, receiver: e.target.value }))}
            >
              <option value="">Select a recipient</option>
              {recipientOptions.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({opt.role})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="msg-subject">Subject</label>
            <input 
              id="msg-subject" 
              value={draft.subject} 
              onChange={(e) => setDraft((prev) => ({ ...prev, subject: e.target.value }))} 
              placeholder="Message subject"
            />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="msg-body">Message</label>
            <textarea 
              id="msg-body" 
              value={draft.message} 
              onChange={(e) => setDraft((prev) => ({ ...prev, message: e.target.value }))} 
              placeholder="Type your message here"
              rows={6}
            />
          </div>
          {error && (
            <div className="form-field form-full-width">
              <p style={{ color: '#dc3545' }}>{error}</p>
            </div>
          )}
          <div className="inline-actions form-full-width">
            <button 
              className="btn btn-primary" 
              onClick={handleSendMessage}
              disabled={sending}
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
            <button 
              className="btn btn-ghost" 
              onClick={() => {
                setShowSendForm(false)
                setDraft({ receiver: '', subject: '', message: '' })
                setError(null)
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default AdminMessagesPage
