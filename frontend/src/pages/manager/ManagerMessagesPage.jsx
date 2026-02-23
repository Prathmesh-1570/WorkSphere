import { useEffect, useState, useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import { getManagerMessages, sendMessage, getTeamMembers } from '../../services/managerService'

function ManagerMessagesPage() {
  const [messages, setMessages] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showSendForm, setShowSendForm] = useState(false)
  const [draft, setDraft] = useState({ receiver: '', subject: '', message: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    loadMessagesAndTeam()
  }, [])

  const loadMessagesAndTeam = async () => {
    try {
      setLoading(true)
      const [messagesData, teamData] = await Promise.all([
        getManagerMessages(),
        getTeamMembers()
      ])
      setMessages(Array.isArray(messagesData) ? messagesData : [])
      setTeamMembers(Array.isArray(teamData) ? teamData : [])
    } catch (err) {
      console.error('Failed to load data:', err)
      setMessages([])
      setTeamMembers([])
    } finally {
      setLoading(false)
    }
  }

  // Prepare recipient options: team members + admin
  const recipientOptions = useMemo(() => {
    const options = [
      ...teamMembers.map(member => ({
        id: member.id || member.userId,
        name: member.name || 'Unknown',
        role: 'Team Member'
      })),
      { id: 'ADMIN', name: 'Admin', role: 'Administrator' }
    ]
    return options
  }, [teamMembers])

  const selectedRecipient = useMemo(() => {
    return recipientOptions.find(opt => opt.id === draft.receiver) || null
  }, [draft.receiver, recipientOptions])

  const totalMessages = messages.length
  const totalRecipients = recipientOptions.length

  const columns = [
    { key: 'sender', label: 'From/To', sortable: true, render: (val, row) => row.sender === 'ADMIN' ? 'Admin' : val },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'message', label: 'Message', sortable: false, render: (val) => val?.length > 100 ? val.substring(0, 100) + '...' : val },
    { key: 'createdAt', label: 'Time', sortable: true }
  ]

  const handleSendMessage = async () => {
    setError(null)
    if (!draft.receiver || !draft.subject || !draft.message) {
      setError('Please fill in all fields')
      return
    }
    try {
      setSending(true)
      await sendMessage({
        receiverId: draft.receiver,
        subject: draft.subject,
        message: draft.message
      })
      setSuccess('Message sent successfully')
      setTimeout(() => setSuccess(null), 3000)
      await loadMessagesAndTeam()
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
          <p className="dash-page-subtitle">Communicate with your team members and admin</p>
        </div>
        <Button 
          className="btn-primary manager-messages-cta"
          onClick={() => setShowSendForm(true)}
        >
          Send Message
        </Button>
      </div>

      <div className="dash-grid dash-grid-2 manager-messages-summary-grid">
        <div className="dash-summary-card manager-messages-summary-card">
          <h4 className="dash-summary-title">Inbox Messages</h4>
          <p className="dash-summary-value">{totalMessages}</p>
          <span className="dash-summary-label">Total message records</span>
        </div>
        <div className="dash-summary-card manager-messages-summary-card">
          <h4 className="dash-summary-title">Available Recipients</h4>
          <p className="dash-summary-value">{totalRecipients}</p>
          <span className="dash-summary-label">Team members + admin</span>
        </div>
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

      <div className="dash-card manager-messages-inbox-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Message Inbox</h3>
          <span className="dash-text-muted">{selectedRecipient ? `Ready to message ${selectedRecipient.name}` : 'Review recent conversations'}</span>
        </div>
        {messages.length > 0 ? (
          <DataTable columns={columns} data={messages} searchable pageSize={10} />
        ) : (
          <p className="dash-empty-state">No messages yet</p>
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
          <div className="inline-actions form-full-width manager-messages-modal-actions">
            <button 
              className="btn btn-primary manager-messages-send-btn" 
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

export default ManagerMessagesPage
