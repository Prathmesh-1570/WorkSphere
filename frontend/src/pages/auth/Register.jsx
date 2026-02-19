import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { registerRequest } from '../../services/authService'

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'EMPLOYEE'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setLoading(true)
      await registerRequest({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role
      })
      navigate('/login')
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p>Register a new user profile for WorkSphere.</p>

        <form onSubmit={onSubmit} className="form-grid">
          <Input label="Name" name="name" value={form.name} onChange={onChange} required />
          <Input label="Email" name="email" type="email" value={form.email} onChange={onChange} required />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
          />
          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={onChange}
            required
          />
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

          {error ? <p className="error-text">{error}</p> : null}

          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </Button>
        </form>

        <p className="muted auth-link">
          Have an account? <Link to="/login">Back to login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
