import { useEffect, useState } from 'react'
import { requestsApi } from '../../services/api'

function RequestsPage() {
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ title: '', description: '', requesterId: '', assigneeId: '', priority: 'MEDIUM' })

  const loadRequests = async () => {
    try {
      const response = await requestsApi.getRequests()
      setRequests(response.data)
    } catch {
      setRequests([])
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      await requestsApi.createRequest(form)
      setForm({ title: '', description: '', requesterId: '', assigneeId: '', priority: 'MEDIUM' })
      loadRequests()
    } catch {
      const fallback = {
        ...form,
        id: Math.random().toString(36).slice(2),
        status: 'OPEN'
      }
      setRequests((previous) => [fallback, ...previous])
      setForm({ title: '', description: '', requesterId: '', assigneeId: '', priority: 'MEDIUM' })
    }
  }

  return (
    <section className="two-col-layout">
      <div className="panel">
        <div className="panel__header">
          <h3>Request List</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Requester</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.length ? (
                requests.map((item) => (
                  <tr key={item.id || item.title}>
                    <td>{item.title}</td>
                    <td>{item.requesterId}</td>
                    <td>{item.assigneeId || 'N/A'}</td>
                    <td>{item.priority}</td>
                    <td>
                      <span className="status-pill">{item.status || 'OPEN'}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <h3>Create Request</h3>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          <input name="title" placeholder="Request Title" value={form.title} onChange={handleChange} required />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            rows="4"
          />
          <input name="requesterId" placeholder="Requester ID" value={form.requesterId} onChange={handleChange} required />
          <input name="assigneeId" placeholder="Assignee ID" value={form.assigneeId} onChange={handleChange} />
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
          <button className="btn btn--primary" type="submit">
            Create Request
          </button>
        </form>
      </div>
    </section>
  )
}

export default RequestsPage
