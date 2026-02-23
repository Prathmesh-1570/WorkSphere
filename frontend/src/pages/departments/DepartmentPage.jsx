import { useMemo, useState } from 'react'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Table from '../../components/common/Table'
import { useApp } from '../../hooks/useApp'
import { matchesSearch, paginate } from '../../utils/helpers'

const initialDepartment = { name: '', manager: '', description: '' }

function DepartmentPage() {
  const { departments, upsertDepartment, deleteDepartment } = useApp()
  const [form, setForm] = useState(initialDepartment)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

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
    await upsertDepartment({ ...form, id: editingId || undefined })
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
    await deleteDepartment(id)
  }

  const filtered = useMemo(
    () => departments.filter((item) => matchesSearch(item.name, search) || matchesSearch(item.manager, search)),
    [departments, search]
  )

  const rows = useMemo(() => paginate(filtered, page, pageSize), [filtered, page])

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
          <Input
            label="Search Department"
            name="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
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

      <Table columns={columns} rows={rows} page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} />
    </div>
  )
}

export default DepartmentPage
