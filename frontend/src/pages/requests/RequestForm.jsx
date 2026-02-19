import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { createRequest, getRequestById, updateRequest } from '../../services/requestService'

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

  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      if (!isEdit) {
        return
      }
      try {
        const response = await getRequestById(id)
        setForm((prev) => ({ ...prev, ...response?.data }))
      } catch {
        setError('Unable to load request details.')
      }
    }
    load()
  }, [id, isEdit])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      setLoading(true)
      if (isEdit) {
        await updateRequest(id, form)
      } else {
        await createRequest(form)
      }
      navigate('/requests')
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Failed to save request.')
    } finally {
      setLoading(false)
    }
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
        <Input label="Created By" name="createdBy" value={form.createdBy} onChange={onChange} />
        <Input label="Assigned To" name="assignedTo" value={form.assignedTo} onChange={onChange} />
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
          <Button type="button" variant="ghost" onClick={() => navigate('/requests')}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Request'}
          </Button>
        </div>
      </form>
    </section>
  )
}

export default RequestForm
