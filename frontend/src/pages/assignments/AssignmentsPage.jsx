import { useEffect, useState } from 'react'
import { assignmentsApi } from '../../services/api'

function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [form, setForm] = useState({ requestId: '', assignedToUserId: '', dueDate: '' })

  const loadAssignments = async () => {
    try {
      const response = await assignmentsApi.getAssignments()
      setAssignments(response.data)
    } catch {
      setAssignments([
        { id: 'a1', requestId: 'req-101', assignedToUserId: 'emp-13', status: 'IN_PROGRESS', dueDate: '2026-02-22' },
        { id: 'a2', requestId: 'req-087', assignedToUserId: 'emp-08', status: 'PENDING', dueDate: '2026-02-24' }
      ])
    }
  }

  useEffect(() => {
    loadAssignments()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleAssign = (event) => {
    event.preventDefault()
    const item = {
      id: Math.random().toString(36).slice(2),
      ...form,
      status: 'PENDING'
    }
    setAssignments((previous) => [item, ...previous])
    setForm({ requestId: '', assignedToUserId: '', dueDate: '' })
  }

  const markDone = (id) => {
    setAssignments((previous) => previous.map((item) => (item.id === id ? { ...item, status: 'COMPLETED' } : item)))
  }

  return (
    <section className="two-col-layout">
      <div className="panel">
        <div className="panel__header">
          <h3>Task Assignments</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Assigned To</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((item) => (
                <tr key={item.id}>
                  <td>{item.requestId}</td>
                  <td>{item.assignedToUserId}</td>
                  <td>{item.dueDate || 'N/A'}</td>
                  <td>
                    <span className="status-pill">{item.status}</span>
                  </td>
                  <td>
                    <button className="btn btn--secondary" onClick={() => markDone(item.id)}>
                      Mark Complete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <h3>Assign Task</h3>
        </div>
        <form className="form-stack" onSubmit={handleAssign}>
          <input name="requestId" placeholder="Request ID" value={form.requestId} onChange={handleChange} required />
          <input
            name="assignedToUserId"
            placeholder="Assign To (User ID)"
            value={form.assignedToUserId}
            onChange={handleChange}
            required
          />
          <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
          <button className="btn btn--primary" type="submit">
            Assign
          </button>
        </form>
      </div>
    </section>
  )
}

export default AssignmentsPage
