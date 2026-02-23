import { useEffect, useState } from 'react'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { useAuth } from '../../hooks/useAuth'
import { changePassword, getCurrentUser, updateCurrentUser } from '../../services/userService'

function Settings() {
  const { auth } = useAuth()
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: ''
  })
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const current = await getCurrentUser()
        setProfile((prev) => ({
          ...prev,
          name: current?.name || auth?.user?.name || '',
          email: current?.email || auth?.user?.email || '',
          phone: current?.phone || ''
        }))
      } catch {
        setProfile((prev) => ({ ...prev, name: auth?.user?.name || '', email: auth?.user?.email || '' }))
      }
    }
    load()
  }, [auth?.user?.email, auth?.user?.name])

  const onChange = (event) => {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    try {
      setError('')
      await updateCurrentUser({ name: profile.name, email: profile.email, phone: profile.phone })

      if (profile.currentPassword || profile.newPassword || confirmPassword) {
        if (!profile.currentPassword || !profile.newPassword || !confirmPassword) {
          setError('Please complete all password fields to change password.')
          setSaved(false)
          return
        }
        if (profile.newPassword !== confirmPassword) {
          setError('New password and confirm password must match.')
          setSaved(false)
          return
        }
        await changePassword(profile.currentPassword, profile.newPassword)
      }

      setSaved(true)
      setProfile((prev) => ({ ...prev, currentPassword: '', newPassword: '' }))
      setConfirmPassword('')
    } catch (err) {
      setSaved(false)
      setError(err?.response?.data?.message || err?.message || 'Failed to save settings.')
    }
  }

  return (
    <div className="stack-lg">
      <section className="card form-card">
        <h3>Profile Settings</h3>
        <form onSubmit={onSubmit} className="form-grid two-columns">
          <Input label="Name" name="name" value={profile.name} onChange={onChange} />
          <Input label="Email" name="email" type="email" value={profile.email} onChange={onChange} />
          <Input label="Phone" name="phone" value={profile.phone} onChange={onChange} />
          <Input
            label="Current Password"
            name="currentPassword"
            type="password"
            value={profile.currentPassword}
            onChange={onChange}
          />
          <Input
            label="New Password"
            name="newPassword"
            type="password"
            value={profile.newPassword}
            onChange={onChange}
          />
          <Input label="Confirm Password" name="confirmPassword" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          <div className="form-full-width">
            <Button type="submit">Save Profile</Button>
          </div>
          {saved ? <p className="muted form-full-width">Profile updated successfully.</p> : null}
          {error ? <p className="muted form-full-width" style={{ color: '#dc2626' }}>{error}</p> : null}
        </form>
      </section>

      <section className="card">
        <h3>Security</h3>
        <p className="muted-text" style={{ margin: 0 }}>Personal information and password management only.</p>
      </section>
    </div>
  )
}

export default Settings
