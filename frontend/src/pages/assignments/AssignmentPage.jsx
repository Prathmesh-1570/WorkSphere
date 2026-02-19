import { useEffect, useState } from 'react'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import { createAssignment, getAssignments, updateAssignment } from '../../services/assignmentService'

const initialForm = {
  requestId: '',
  employee: '',
  assignedBy: '',
  assignmentDate: '',
  status: 'ASSIGNED'
}

function AssignmentPage() {
  const [form, setForm] = useState(initialForm)
  const [assignments, setAssignments] = useState([])
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getAssignments()
        const payload = response?.data?.content || response?.data || []
        setAssignments(
          payload.length
            ? payload
            : [
                {
                  id: 201,
                  requestId: 'REQ-101',
                  employee: 'Mia Walker',
                  assignedBy: 'Ava Johnson',
                  assignmentDate: '2026-02-18',
                  status: 'ASSIGNED'
                }
              ]
        )
      } catch {
        setAssignments([
          {
            id: 201,
            requestId: 'REQ-101',
            employee: 'Mia Walker',
            assignedBy: 'Ava Johnson',
            assignmentDate: '2026-02-18',
            status: 'ASSIGNED'
          }
        ])
      }
    }
    load()
  }, [])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (editingId) {
      try {
        await updateAssignment(editingId, form)
      } catch {
        // optimistic local update
      }
      setAssignments((prev) => prev.map((item) => (item.id === editingId ? { ...item, ...form } : item)))
      resetForm()
      return
    }

    try {
      const response = await createAssignment(form)
      const payload = response?.data || { id: Date.now(), ...form }
      setAssignments((prev) => [payload, ...prev])
    } catch {
      setAssignments((prev) => [{ id: Date.now(), ...form }, ...prev])
    }
    resetForm()
  }

  const columns = [
    { key: 'requestId', label: 'Request' },
    { key: 'employee', label: 'Employee' },
    { key: 'assignedBy', label: 'Assigned By' },
    { key: 'assignmentDate', label: 'Assignment Date' },
    {
      key: 'status',
      label: 'Status',
      render: (value) => <Badge text={value} type={value === 'COMPLETED' ? 'success' : 'warning'} />
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Button
          variant="ghost"
          onClick={() => {
            setEditingId(row.id)
            setForm({
              requestId: row.requestId || '',
              employee: row.employee || '',
              assignedBy: row.assignedBy || '',
              assignmentDate: row.assignmentDate || '',
              status: row.status || 'ASSIGNED'
            })
          }}
        >
          Update
        </Button>
      )
    }
  ]

  return (
    <div className="stack-lg">
      <section className="card form-card">
        <h3>{editingId ? 'Update Assignment' : 'Assign Task'}</h3>
        <form onSubmit={onSubmit} className="form-grid two-columns">
          <Input label="Request Selection" name="requestId" value={form.requestId} onChange={onChange} required />
          <Input label="Employee Selection" name="employee" value={form.employee} onChange={onChange} required />
          <Input label="Assigned By" name="assignedBy" value={form.assignedBy} onChange={onChange} required />
          <Input
            label="Assignment Date"
            name="assignmentDate"
            type="date"
            value={form.assignmentDate}
            onChange={onChange}
            required
          />
          <Input
            label="Status"
            name="status"
            as="select"
            value={form.status}
            onChange={onChange}
            options={[
              { label: 'Assigned', value: 'ASSIGNED' },
              { label: 'In Progress', value: 'IN_PROGRESS' },
              { label: 'Completed', value: 'COMPLETED' }
            ]}
          />

          <div className="inline-actions form-full-width">
            {editingId ? (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit">{editingId ? 'Update Assignment' : 'Create Assignment'}</Button>
          </div>
        </form>
      </section>

      <Table columns={columns} rows={assignments} total={assignments.length} page={1} pageSize={assignments.length || 1} onPageChange={() => {}} />
    </div>
  )
}

export default AssignmentPage
