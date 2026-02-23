import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { useAuth } from '../../hooks/useAuth'
import { getPostLoginPath, normalizePlan } from '../../utils/plan'
import { getRoleHomePath } from '../../utils/role'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { login, loading } = useAuth()

  const [form, setForm] = useState({ email: '', password: '', rememberMe: true })
  const [error, setError] = useState('')

  const onChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const result = await login(form)
      const planFromUrl = searchParams.get('plan')
      const plan = normalizePlan(planFromUrl || result?.user?.plan || sessionStorage.getItem('selectedPlan') || 'all-in-one')
      sessionStorage.setItem('selectedPlan', plan)
      const userPayload = {
        ...result?.user,
        plan,
        onboardingCompleted: result?.onboardingCompleted
      }
      const roleHome = userPayload?.role ? getRoleHomePath(userPayload.role) : null
      const fallbackPath = roleHome || getPostLoginPath(userPayload)
      navigate(location.state?.from?.pathname || fallbackPath, { replace: true })
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Invalid credentials. Please try again.')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome to WorkSphere</h1>
        <p>Login to continue managing workforce and requests.</p>
        <p className="muted">Demo: admin@worksphere.com / admin123</p>

        <form onSubmit={onSubmit} className="form-grid">
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="you@company.com"
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            placeholder="••••••••"
            required
          />

          <label className="checkbox-row" htmlFor="rememberMe">
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={form.rememberMe}
              onChange={onChange}
            />
            Remember me
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <Button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <p className="muted auth-link">
          Need an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
