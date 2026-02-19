import { useEffect, useState } from 'react'
import api from '../../services/api'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'

const initialDepartment = { name: '', manager: '', description: '' }

function DepartmentPage() {
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(initialDepartment)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await api.get('/departments')
        setDepartments(response?.data?.content || response?.data || [])
      } catch {
        setDepartments([
          { id: 1, name: 'Operations', manager: 'Ava Johnson', description: 'Core operations support' },
          { id: 2, name: 'HR', manager: 'Mason Lee', description: 'Workforce and policy management' }
        ])
      }
    }

    loadDepartments()
  }, [])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialDepartment)
    setEditingId(null)
  }

  const onSave = async (event) => {
    event.preventDefault()
    if (editingId) {
      try {
        await api.put(`/departments/${editingId}`, form)
      } catch {
        // optimistic local update
      }
      setDepartments((prev) => prev.map((item) => (item.id === editingId ? { ...item, ...form } : item)))
      resetForm()
      return
    }

    try {
      const response = await api.post('/departments', form)
      const created = response?.data || { id: Date.now(), ...form }
      setDepartments((prev) => [created, ...prev])
    } catch {
      setDepartments((prev) => [{ id: Date.now(), ...form }, ...prev])
    }
    resetForm()
  }

  const onEdit = (department) => {
    setEditingId(department.id)
    setForm({
      name: department.name || '',
      manager: department.manager || '',
      description: department.description || ''
    })
  }

  const onDelete = async (id) => {
    try {
      await api.delete(`/departments/${id}`)
    } catch {
      // optimistic local update
    }
    setDepartments((prev) => prev.filter((item) => item.id !== id))
  }

  const columns = [
    { key: 'name', label: 'Department Name' },
    { key: 'manager', label: 'Manager' },
    { key: 'description', label: 'Description' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="inline-actions">
          <Button variant="ghost" onClick={() => onEdit(row)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => onDelete(row.id)}>
            Delete
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="stack-lg">
      <section className="card form-card">
        <h3>{editingId ? 'Edit Department' : 'Add Department'}</h3>
        <form onSubmit={onSave} className="form-grid two-columns">
          <Input label="Department Name" name="name" value={form.name} onChange={onChange} required />
          <Input label="Manager" name="manager" value={form.manager} onChange={onChange} required />
          <Input
            label="Description"
            name="description"
            as="textarea"
            value={form.description}
            onChange={onChange}
            className="form-full-width"
          />
          <div className="inline-actions form-full-width">
            {editingId ? (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit">{editingId ? 'Update Department' : 'Add Department'}</Button>
          </div>
        </form>
      </section>

      <Table columns={columns} rows={departments} page={1} pageSize={departments.length || 1} total={departments.length} onPageChange={() => {}} />
    </div>
  )
}

export default DepartmentPage
