import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../hooks/useAuth'
import { changePassword, getCurrentUser, updateCurrentUser } from '../../services/userService'

function ManagerSettingsPage() {
  const { auth } = useAuth()
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', department: '' })
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const current = await getCurrentUser()
        setProfile({
          name: current?.name || auth?.user?.name || '',
          email: current?.email || auth?.user?.email || '',
          phone: current?.phone || '',
          department: current?.department || auth?.user?.department || current?.departmentId || auth?.user?.departmentId || ''
        })
      } catch {
        setProfile({
          name: auth?.user?.name || '',
          email: auth?.user?.email || '',
          phone: '',
          department: auth?.user?.department || auth?.user?.departmentId || ''
        })
      }
    }
    load()
  }, [auth?.user?.email, auth?.user?.name])

  const onSaveProfile = async () => {
    try {
      setError('')
      await updateCurrentUser(profile)
      setMessage('Profile saved successfully.')
    } catch (err) {
      setMessage('')
      setError(err?.response?.data?.message || err?.message || 'Failed to save profile.')
    }
  }

  const onSavePassword = async () => {
    if (!password.currentPassword || !password.newPassword || !password.confirmPassword) {
      setError('Please complete all password fields.')
      setMessage('')
      return
    }
    if (password.newPassword !== password.confirmPassword) {
      setError('New password and confirm password must match.')
      setMessage('')
      return
    }
    try {
      setError('')
      await changePassword(password.currentPassword, password.newPassword)
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setMessage('Password updated successfully.')
    } catch (err) {
      setMessage('')
      setError(err?.response?.data?.message || err?.message || 'Failed to update password.')
    }
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Settings</h1>
          <p className="dash-page-subtitle">Manage your personal information and password</p>
        </div>
      </div>

      {message ? <div className="dash-card" style={{ marginBottom: '16px', borderLeft: '4px solid #27ae60' }}>{message}</div> : null}
      {error ? <div className="dash-card" style={{ marginBottom: '16px', borderLeft: '4px solid #e74c3c' }}>{error}</div> : null}

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Profile</h3></div>
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="manager-name">Name</label>
            <input id="manager-name" value={profile.name} onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="manager-email">Email</label>
            <input id="manager-email" type="email" value={profile.email} onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="manager-phone">Phone</label>
            <input id="manager-phone" value={profile.phone} onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="manager-department">Department</label>
            <input id="manager-department" value={profile.department} disabled />
          </div>
        </div>
        <button className="dash-btn dash-btn-primary" onClick={onSaveProfile}>Save Profile</button>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Change password</h3></div>
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="current-password">Current password</label>
            <input id="current-password" type="password" value={password.currentPassword} onChange={(event) => setPassword((prev) => ({ ...prev, currentPassword: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" type="password" value={password.newPassword} onChange={(event) => setPassword((prev) => ({ ...prev, newPassword: event.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" type="password" value={password.confirmPassword} onChange={(event) => setPassword((prev) => ({ ...prev, confirmPassword: event.target.value }))} />
          </div>
        </div>
        <button className="dash-btn dash-btn-primary" onClick={onSavePassword}>Update Password</button>
      </div>

    </DashboardLayout>
  )
}

export default ManagerSettingsPage
