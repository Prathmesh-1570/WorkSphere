import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { createUser, getUserById, updateUser } from '../../services/userService'

const initialForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'EMPLOYEE',
  department: '',
  status: 'ACTIVE',
  profileImage: ''
}

function UserForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadUser = async () => {
      if (!isEdit) {
        return
      }
      try {
        const response = await getUserById(id)
        setForm((prev) => ({ ...prev, ...response?.data }))
      } catch {
        setError('Unable to load user details.')
      }
    }

    loadUser()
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
        await updateUser(id, form)
      } else {
        await createUser(form)
      }
      navigate('/users')
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Unable to save user.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card form-card">
      <h3>{isEdit ? 'Edit User' : 'Create User'}</h3>
      <form onSubmit={onSubmit} className="form-grid two-columns">
        <Input label="Name" name="name" value={form.name} onChange={onChange} required />
        <Input label="Email" name="email" type="email" value={form.email} onChange={onChange} required />
        <Input
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          placeholder={isEdit ? 'Leave blank to keep current password' : ''}
          required={!isEdit}
        />
        <Input label="Phone" name="phone" value={form.phone} onChange={onChange} />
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
        />

        {error ? <p className="error-text form-full-width">{error}</p> : null}

        <div className="inline-actions form-full-width">
          <Button type="button" variant="ghost" onClick={() => navigate('/users')}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save User'}
          </Button>
        </div>
      </form>
    </section>
  )
}

export default UserForm
