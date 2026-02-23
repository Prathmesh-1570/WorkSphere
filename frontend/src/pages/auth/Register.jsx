import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { registerRequest } from '../../services/authService'

const roleOptions = [
	{ label: 'Admin', value: 'ADMIN' },
	{ label: 'Manager', value: 'MANAGER' },
	{ label: 'Employee', value: 'EMPLOYEE' }
]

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
			navigate('/login', { replace: true, state: { registered: true, email: form.email } })
		} catch (submitError) {
			setError(submitError?.response?.data?.message || submitError?.message || 'Unable to register. Please try again.')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="auth-page">
			<div className="auth-card">
				<h1>Create WorkSphere Account</h1>
				<p>Register with Admin, Manager, or Employee role.</p>

				<form onSubmit={onSubmit} className="form-grid">
					<Input label="Full Name" name="name" value={form.name} onChange={onChange} required />
					<Input label="Email" name="email" type="email" value={form.email} onChange={onChange} required />
					<div className="form-field">
						<label>Role</label>
						<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
							{roleOptions.map((option) => (
								<label key={option.value} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
									<input
										type="radio"
										name="role"
										value={option.value}
										checked={form.role === option.value}
										onChange={onChange}
									/>
									{option.label}
								</label>
							))}
						</div>
					</div>
					<Input label="Password" name="password" type="password" value={form.password} onChange={onChange} required />
					<Input label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={onChange} required />

					{error ? <p className="error-text">{error}</p> : null}
					<Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</Button>
				</form>

				<p className="muted auth-link">
					Already have an account? <Link to="/login">Login</Link>
				</p>
			</div>
		</div>
	)
}

export default Register
