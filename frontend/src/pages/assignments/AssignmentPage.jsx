import { useState } from 'react'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import Badge from '../../components/common/Badge'
import { useApp } from '../../hooks/useApp'

const initialForm = {
  requestId: '',
  employee: '',
  assignedBy: '',
  assignmentDate: '',
  status: 'ASSIGNED'
}

function AssignmentPage() {
  const { assignments, requests, employees, upsertAssignment } = useApp()
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const onSubmit = (event) => {
    event.preventDefault()
    upsertAssignment({ ...form, id: editingId || undefined })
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
          <Input
            label="Request Selection"
            name="requestId"
            as="select"
            value={form.requestId}
            onChange={onChange}
            options={[
              { label: 'Select request', value: '' },
              ...requests.map((request) => ({ label: request.title, value: request.id }))
            ]}
            required
          />
          <Input
            label="Employee Selection"
            name="employee"
            as="select"
            value={form.employee}
            onChange={onChange}
            options={[
              { label: 'Select employee', value: '' },
              ...employees.map((employee) => ({ label: employee.name, value: employee.name }))
            ]}
            required
          />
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
