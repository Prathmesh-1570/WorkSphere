import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../hooks/useAuth'
import { changePassword, getCurrentUser, updateCurrentUser } from '../../services/userService'

export default function AdminSettingsPage() {
  const { auth } = useAuth()
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    alternatePhone: '',
    designation: '',
    location: '',
    timezone: '',
    address: '',
    bio: '',
    roleId: '',
    departmentId: ''
  })
  const [initialProfile, setInitialProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoadingProfile(true)
        const current = await getCurrentUser()
        const nextProfile = {
          name: current?.name || auth?.user?.name || '',
          email: current?.email || auth?.user?.email || '',
          phone: current?.phone || '',
          alternatePhone: current?.alternatePhone || '',
          designation: current?.designation || '',
          location: current?.location || '',
          timezone: current?.timezone || '',
          address: current?.address || '',
          bio: current?.bio || '',
          roleId: current?.roleId || auth?.user?.role || '',
          departmentId: current?.departmentId || auth?.user?.department || ''
        }
        setProfile(nextProfile)
        setInitialProfile(nextProfile)
      } catch {
        const fallback = {
          name: auth?.user?.name || '',
          email: auth?.user?.email || '',
          phone: '',
          alternatePhone: '',
          designation: '',
          location: '',
          timezone: '',
          address: '',
          bio: '',
          roleId: auth?.user?.role || '',
          departmentId: auth?.user?.department || ''
        }
        setProfile(fallback)
        setInitialProfile(fallback)
      } finally {
        setLoadingProfile(false)
      }
    }
    load()
  }, [auth?.user?.email, auth?.user?.name])

  const isProfileDirty = initialProfile
    ? JSON.stringify(profile) !== JSON.stringify(initialProfile)
    : false

  const handleProfileSave = async () => {
    if (!profile.name || !profile.email) {
      setErrorMessage('Name and email are required.')
      setSavedMessage('')
      return
    }
    try {
      setSavingProfile(true)
      setErrorMessage('')
      const payload = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        alternatePhone: profile.alternatePhone,
        designation: profile.designation,
        location: profile.location,
        timezone: profile.timezone,
        address: profile.address,
        bio: profile.bio
      }
      const saved = await updateCurrentUser(payload)
      const updated = {
        ...profile,
        name: saved?.name || profile.name,
        email: saved?.email || profile.email,
        phone: saved?.phone || profile.phone,
        alternatePhone: saved?.alternatePhone || profile.alternatePhone,
        designation: saved?.designation || profile.designation,
        location: saved?.location || profile.location,
        timezone: saved?.timezone || profile.timezone,
        address: saved?.address || profile.address,
        bio: saved?.bio || profile.bio,
        roleId: saved?.roleId || profile.roleId,
        departmentId: saved?.departmentId || profile.departmentId
      }
      setProfile(updated)
      setInitialProfile(updated)
      setSavedMessage('Profile saved successfully.')
    } catch (error) {
      setSavedMessage('')
      setErrorMessage(error?.response?.data?.message || error?.message || 'Failed to save profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async () => {
    if (!password.currentPassword || !password.newPassword || !password.confirmPassword) {
      setErrorMessage('Please complete all password fields.')
      setSavedMessage('')
      return
    }
    if (password.newPassword !== password.confirmPassword) {
      setErrorMessage('New password and confirm password must match.')
      setSavedMessage('')
      return
    }
    if (password.newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.')
      setSavedMessage('')
      return
    }
    try {
      setSavingPassword(true)
      setErrorMessage('')
      await changePassword(password.currentPassword, password.newPassword)
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSavedMessage('Password updated successfully.')
    } catch (error) {
      setSavedMessage('')
      setErrorMessage(error?.response?.data?.message || error?.message || 'Failed to update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Admin Profile</h1>
        <p className="dash-page-subtitle">Manage your account details and security settings</p>
      </div>

      {savedMessage ? <div className="dash-card">{savedMessage}</div> : null}
      {errorMessage ? <div className="dash-card">{errorMessage}</div> : null}

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Personal Information</h3>
        </div>
        {loadingProfile ? (
          <p>Loading profile...</p>
        ) : (
          <div className="form-grid two-columns">
            <div className="form-field">
              <label htmlFor="admin-name">Full Name</label>
              <input id="admin-name" value={profile.name} onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))} placeholder="Enter full name" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-email">Email</label>
              <input id="admin-email" type="email" value={profile.email} onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))} placeholder="Enter email" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-phone">Primary Phone</label>
              <input id="admin-phone" value={profile.phone} onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Enter phone" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-alt-phone">Alternate Phone</label>
              <input id="admin-alt-phone" value={profile.alternatePhone} onChange={(e) => setProfile((prev) => ({ ...prev, alternatePhone: e.target.value }))} placeholder="Enter alternate phone" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-designation">Designation</label>
              <input id="admin-designation" value={profile.designation} onChange={(e) => setProfile((prev) => ({ ...prev, designation: e.target.value }))} placeholder="e.g. HR Director" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-location">Location</label>
              <input id="admin-location" value={profile.location} onChange={(e) => setProfile((prev) => ({ ...prev, location: e.target.value }))} placeholder="City / Office" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-timezone">Timezone</label>
              <input id="admin-timezone" value={profile.timezone} onChange={(e) => setProfile((prev) => ({ ...prev, timezone: e.target.value }))} placeholder="e.g. Asia/Kolkata" />
            </div>
            <div className="form-field">
              <label htmlFor="admin-role">Role</label>
              <input id="admin-role" value={profile.roleId || '-'} disabled />
            </div>
            <div className="form-field form-full-width">
              <label htmlFor="admin-department">Department</label>
              <input id="admin-department" value={profile.departmentId || '-'} disabled />
            </div>
            <div className="form-field form-full-width">
              <label htmlFor="admin-address">Address</label>
              <textarea id="admin-address" rows={3} value={profile.address} onChange={(e) => setProfile((prev) => ({ ...prev, address: e.target.value }))} placeholder="Enter address" />
            </div>
            <div className="form-field form-full-width">
              <label htmlFor="admin-bio">Bio</label>
              <textarea id="admin-bio" rows={3} value={profile.bio} onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))} placeholder="Short profile summary" />
            </div>
          </div>
        )}

        <div className="inline-actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={handleProfileSave} disabled={savingProfile || !isProfileDirty || loadingProfile}>
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
          <button className="btn btn-ghost" onClick={() => initialProfile && setProfile(initialProfile)} disabled={!isProfileDirty || savingProfile || loadingProfile}>
            Reset
          </button>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Change Password</h3>
        </div>
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="admin-current-password">Current Password</label>
            <input id="admin-current-password" type="password" value={password.currentPassword} onChange={(e) => setPassword((prev) => ({ ...prev, currentPassword: e.target.value }))} placeholder="Current password" />
          </div>
          <div className="form-field" />
          <div className="form-field">
            <label htmlFor="admin-new-password">New Password</label>
            <input id="admin-new-password" type="password" value={password.newPassword} onChange={(e) => setPassword((prev) => ({ ...prev, newPassword: e.target.value }))} placeholder="New password" />
          </div>
          <div className="form-field">
            <label htmlFor="admin-confirm-password">Confirm New Password</label>
            <input id="admin-confirm-password" type="password" value={password.confirmPassword} onChange={(e) => setPassword((prev) => ({ ...prev, confirmPassword: e.target.value }))} placeholder="Confirm new password" />
          </div>
        </div>
        <div className="inline-actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={handlePasswordSave} disabled={savingPassword}>
            {savingPassword ? 'Updating...' : 'Change Password'}
          </button>
          <button className="btn btn-ghost" onClick={() => setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' })} disabled={savingPassword}>
            Clear
          </button>
        </div>
      </div>

    </DashboardLayout>
  )
}
