import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { useApp } from '../../hooks/useApp'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'EMPLOYEE',
  department: '',
  status: 'ACTIVE',
  profileImage: ''
}

function EmployeeForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { employees, upsertEmployee } = useApp()
  const isEdit = Boolean(id)

  const editingEmployee = useMemo(
    () => employees.find((item) => String(item.id) === String(id)) || initialForm,
    [employees, id]
  )

  const [form, setForm] = useState(editingEmployee)
  const [error, setError] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.name || !form.email || !form.department) {
      setError('Name, email and department are required.')
      return
    }

    const payload = {
      ...form,
      id: isEdit ? id : undefined,
      password: isEdit && !form.password ? undefined : form.password
    }
    await upsertEmployee(payload)
    navigate('/app/employees')
  }

  return (
    <section className="card form-card">
      <h3>{isEdit ? 'Edit Employee' : 'Create Employee'}</h3>
      <form onSubmit={onSubmit} className="form-grid two-columns">
        <Input label="Name" name="name" value={form.name} onChange={onChange} required />
        <Input label="Email" name="email" type="email" value={form.email} onChange={onChange} required />
        <Input label="Phone" name="phone" value={form.phone} onChange={onChange} />
        <Input label="Password" name="password" type="password" value={form.password} onChange={onChange} required={!isEdit} />
        <Input
          label="Role"
          name="role"
          as="select"
          value={form.role}
          onChange={onChange}
          options={[
            { label: 'Employee', value: 'EMPLOYEE' },
            { label: 'Manager', value: 'MANAGER' },
            { label: 'Admin', value: 'ADMIN' }
          ]}
        />
        <Input label="Department" name="department" value={form.department} onChange={onChange} />
        <Input
          label="Status"
          name="status"
          as="select"
          value={form.status}
          onChange={onChange}
          options={[
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Inactive', value: 'INACTIVE' }
          ]}
        />
        <Input
          label="Profile Image URL"
          name="profileImage"
          value={form.profileImage}
          onChange={onChange}
          className="form-full-width"
        />

        {error ? <p className="error-text form-full-width">{error}</p> : null}

        <div className="inline-actions form-full-width">
          <Button type="button" variant="ghost" onClick={() => navigate('/app/employees')}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? 'Update Employee' : 'Create Employee'}</Button>
        </div>
      </form>
    </section>
  )
}

export default EmployeeForm
