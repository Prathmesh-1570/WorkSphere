import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { useApp } from '../../hooks/useApp'

const initialForm = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  deadline: '',
  createdBy: '',
  assignedTo: '',
  status: 'OPEN'
}

function RequestForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { requests, employees, upsertRequest } = useApp()

  const editingRequest = useMemo(
    () => requests.find((item) => String(item.id) === String(id)) || initialForm,
    [requests, id]
  )

  const [form, setForm] = useState(editingRequest)
  const [error, setError] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.title || !form.deadline || !form.createdBy) {
      setError('Title, deadline and created by are required.')
      return
    }

    await upsertRequest({ ...form, id: isEdit ? id : undefined })
    navigate('/app/requests')
  }

  return (
    <section className="card form-card">
      <h3>{isEdit ? 'Edit Request' : 'Create Request'}</h3>
      <form onSubmit={onSubmit} className="form-grid two-columns">
        <Input label="Title" name="title" value={form.title} onChange={onChange} required />
        <Input
          label="Priority"
          name="priority"
          as="select"
          value={form.priority}
          onChange={onChange}
          options={[
            { label: 'Low', value: 'LOW' },
            { label: 'Medium', value: 'MEDIUM' },
            { label: 'High', value: 'HIGH' }
          ]}
        />
        <Input
          label="Description"
          name="description"
          as="textarea"
          value={form.description}
          onChange={onChange}
          className="form-full-width"
        />
        <Input label="Deadline" name="deadline" type="date" value={form.deadline} onChange={onChange} />
        <Input label="Created By" name="createdBy" value={form.createdBy} onChange={onChange} required />
        <Input
          label="Assigned Employee"
          name="assignedTo"
          as="select"
          value={form.assignedTo}
          onChange={onChange}
          options={[
            { label: 'Select employee', value: '' },
            ...employees.map((employee) => ({ label: employee.name, value: employee.name }))
          ]}
        />
        <Input
          label="Status"
          name="status"
          as="select"
          value={form.status}
          onChange={onChange}
          options={[
            { label: 'Open', value: 'OPEN' },
            { label: 'In Progress', value: 'IN_PROGRESS' },
            { label: 'Completed', value: 'COMPLETED' }
          ]}
        />

        {error ? <p className="error-text form-full-width">{error}</p> : null}

        <div className="inline-actions form-full-width">
          <Button type="button" variant="ghost" onClick={() => navigate('/app/requests')}>
            Cancel
          </Button>
          <Button type="submit">Save Request</Button>
        </div>
      </form>
    </section>
  )
}

export default RequestForm
