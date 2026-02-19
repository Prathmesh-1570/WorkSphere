import { useState } from 'react'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'

function Settings() {
  const [profile, setProfile] = useState({
    name: 'Admin User',
    email: 'admin@worksphere.com',
    phone: '+1-202-555-0148',
    currentPassword: '',
    newPassword: ''
  })

  const onChange = (event) => {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = (event) => {
    event.preventDefault()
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
          <div className="form-full-width">
            <Button type="submit">Save Profile</Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h3>System Settings</h3>
        <div className="settings-tags">
          <span>Roles</span>
          <span>Permissions</span>
          <span>Preferences</span>
        </div>
      </section>
    </div>
  )
}

export default Settings
