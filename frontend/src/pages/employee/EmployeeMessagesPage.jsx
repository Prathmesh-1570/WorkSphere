import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import { getEmployeeMessages, sendEmployeeMessage } from '../../services/employeeService'

function EmployeeMessagesPage() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showSendForm, setShowSendForm] = useState(false)
  const [draft, setDraft] = useState({ subject: '', message: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const data = await getEmployeeMessages()
      setMessages(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load messages:', err)
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { key: 'sender', label: 'From/To', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'message', label: 'Message', sortable: false, render: (val) => val?.length > 100 ? val.substring(0, 100) + '...' : val },
    { key: 'sentAt', label: 'Time', sortable: true }
  ]

  const handleSendMessage = async () => {
    setError(null)
    if (!draft.subject || !draft.message) {
      setError('Please fill in all fields')
      return
    }
    try {
      setSending(true)
      await sendEmployeeMessage({
        subject: draft.subject,
        message: draft.message
      })
      setSuccess('Message sent to your manager')
      setTimeout(() => setSuccess(null), 3000)
      await loadMessages()
      setDraft({ subject: '', message: '' })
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
          <p className="dash-page-subtitle">Communicate with your manager</p>
        </div>
        <Button 
          label="Send Message to Manager" 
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
        <div className="dash-card-header"><h3 className="dash-card-title">Message Inbox</h3></div>
        {messages.length > 0 ? (
          <DataTable columns={columns} data={messages} searchable pageSize={10} />
        ) : (
          <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No messages yet</p>
        )}
      </div>

      <Modal 
        isOpen={showSendForm}
        title="Send Message to Manager"
        onClose={() => setShowSendForm(false)}
        size="md"
      >
        <div className="form-grid">
          <div className="form-field form-full-width">
            <label>To</label>
            <p style={{ padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px', margin: 0 }}>Your Manager</p>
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
                setDraft({ subject: '', message: '' })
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

export default EmployeeMessagesPage
