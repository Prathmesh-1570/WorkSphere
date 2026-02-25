import { useEffect, useRef, useState } from 'react'
import { FiCamera, FiTrash2 } from 'react-icons/fi'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import { useAuth } from '../../hooks/useAuth'
import { getCurrentUser, updateCurrentUser, changePassword } from '../../services/userService'
import '../../styles/admin-profile-page.css'

const resolveProfileImage = (userData, storedImage) => {
  return userData?.profileImage || userData?.avatarUrl || userData?.photoUrl || storedImage || ''
}

const getInitials = (name) => {
  const chunks = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (chunks.length === 0) return 'A'
  if (chunks.length === 1) return chunks[0].slice(0, 1).toUpperCase()
  return `${chunks[0].slice(0, 1)}${chunks[1].slice(0, 1)}`.toUpperCase()
}

function AdminProfilePage() {
  const { auth } = useAuth()
  const authUser = auth?.user

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordError, setPasswordError] = useState(null)
  const [passwordSuccess, setPasswordSuccess] = useState(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const fileInputRef = useRef(null)

  const profileStorageKey = `worksphere_admin_profile_photo_${authUser?.id || authUser?.email || 'admin'}`

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      const userData = await getCurrentUser()
      const storedImage = localStorage.getItem(profileStorageKey)

      setProfile({
        id: userData?.id,
        name: userData?.name || authUser?.name || '',
        email: userData?.email || authUser?.email || '',
        roleId: userData?.roleId || authUser?.role || '',
        departmentId: userData?.departmentId || authUser?.department || authUser?.departmentId || '',
        phone: userData?.phone || '',
        alternatePhone: userData?.alternatePhone || '',
        designation: userData?.designation || '',
        location: userData?.location || '',
        timezone: userData?.timezone || '',
        address: userData?.address || '',
        bio: userData?.bio || '',
        profileImage: resolveProfileImage(userData, storedImage)
      })
    } catch (err) {
      const storedImage = localStorage.getItem(profileStorageKey)
      setProfile({
        id: authUser?.id,
        name: authUser?.name || '',
        email: authUser?.email || '',
        roleId: authUser?.role || '',
        departmentId: authUser?.department || authUser?.departmentId || '',
        phone: '',
        alternatePhone: '',
        designation: '',
        location: '',
        timezone: '',
        address: '',
        bio: '',
        profileImage: storedImage || ''
      })
      setError(err?.response?.data?.message || err?.message || 'Failed to load admin profile')
    } finally {
      setLoading(false)
    }
  }

  const onChange = (event) => {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async () => {
    if (!profile?.name || !profile?.email) {
      setError('Name and email are required.')
      return
    }

    try {
      setSaving(true)
      setError(null)
      setSuccess(null)

      await updateCurrentUser({
        name: profile?.name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        alternatePhone: profile?.alternatePhone || '',
        designation: profile?.designation || '',
        location: profile?.location || '',
        timezone: profile?.timezone || '',
        address: profile?.address || '',
        bio: profile?.bio || '',
        profileImage: profile?.profileImage || ''
      })

      localStorage.setItem(profileStorageKey, profile?.profileImage || '')
      setSuccess('Admin profile saved successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file.')
      return
    }

    const maxSize = 2 * 1024 * 1024
    if (file.size > maxSize) {
      setError('Image size must be less than 2MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const imageDataUrl = String(reader.result || '')
      setProfile((prev) => ({ ...prev, profileImage: imageDataUrl }))
      localStorage.setItem(profileStorageKey, imageDataUrl)
      setError(null)
      setSuccess('Profile picture updated. Save profile to sync to account.')
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const handleRemovePhoto = () => {
    setProfile((prev) => ({ ...prev, profileImage: '' }))
    localStorage.removeItem(profileStorageKey)
    setSuccess('Profile picture removed. Save profile to sync changes.')
  }

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required')
      return
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters')
      return
    }

    try {
      setChangingPassword(true)
      setPasswordError(null)
      await changePassword(passwordData.currentPassword, passwordData.newPassword)
      setPasswordSuccess('Password changed successfully!')
      setTimeout(() => {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setPasswordSuccess(null)
        setShowPasswordModal(false)
      }, 2000)
    } catch (err) {
      setPasswordError(err?.response?.data?.message || err?.message || 'Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header"><h1 className="dash-page-title">Admin Profile</h1></div>
        <div className="dash-card"><p>Loading admin profile...</p></div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header admin-profile-header">
        <div>
          <h1 className="dash-page-title">Admin Profile</h1>
          <p className="dash-page-subtitle">Modern profile center with account identity, leadership details, and secure controls</p>
        </div>
      </div>

      {error && (
        <div className="dash-card admin-profile-feedback is-error">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card admin-profile-feedback is-success">
          <p>{success}</p>
        </div>
      )}

      <div className="dash-card admin-profile-hero-card">
        <div className="admin-profile-hero">
          <div className="admin-profile-avatar-wrap">
            {profile?.profileImage ? (
              <img src={profile.profileImage} alt="Admin profile" className="admin-profile-avatar" />
            ) : (
              <div className="admin-profile-avatar admin-profile-avatar-placeholder">{getInitials(profile?.name)}</div>
            )}
          </div>
          <div className="admin-profile-hero-meta">
            <h3>{profile?.name || 'Admin'}</h3>
            <p>{profile?.email || 'No email available'}</p>
            <span>{profile?.departmentId || 'Department'} • {profile?.roleId || 'Admin'}</span>
          </div>
          <div className="admin-profile-hero-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />
            <button className="dash-btn dash-btn-secondary" onClick={() => fileInputRef.current?.click()}>
              <FiCamera /> Upload Photo
            </button>
            <button className="dash-btn dash-btn-secondary" onClick={handleRemovePhoto}>
              <FiTrash2 /> Remove
            </button>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Personal Information</h3>
        <div className="dash-grid dash-grid-2">
          <label>Full Name<input className="dash-filter-input" name="name" value={profile?.name || ''} onChange={onChange} /></label>
          <label>Email<input className="dash-filter-input" name="email" value={profile?.email || ''} onChange={onChange} /></label>
          <label>Role<input className="dash-filter-input" name="roleId" value={profile?.roleId || ''} disabled /></label>
          <label>Department<input className="dash-filter-input" name="departmentId" value={profile?.departmentId || ''} disabled /></label>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Professional Information</h3>
        <div className="dash-grid dash-grid-2">
          <label>Designation<input className="dash-filter-input" name="designation" value={profile?.designation || ''} onChange={onChange} /></label>
          <label>Timezone<input className="dash-filter-input" name="timezone" value={profile?.timezone || ''} onChange={onChange} /></label>
          <label>Location<input className="dash-filter-input" name="location" value={profile?.location || ''} onChange={onChange} /></label>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Contact Information</h3>
        <div className="dash-grid dash-grid-2">
          <label>Primary Phone<input className="dash-filter-input" name="phone" value={profile?.phone || ''} onChange={onChange} /></label>
          <label>Alternate Phone<input className="dash-filter-input" name="alternatePhone" value={profile?.alternatePhone || ''} onChange={onChange} /></label>
          <label>Address<input className="dash-filter-input" name="address" value={profile?.address || ''} onChange={onChange} /></label>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">About</h3>
        <label>
          Bio
          <textarea className="dash-filter-input" rows={4} name="bio" value={profile?.bio || ''} onChange={onChange} />
        </label>
      </div>

      <div className="dash-card">
        <div className="admin-profile-footer-actions">
          <button className="dash-btn dash-btn-primary" onClick={handleSaveProfile} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
          <button className="dash-btn dash-btn-secondary" onClick={() => setShowPasswordModal(true)}>
            Change Password
          </button>
        </div>
      </div>

      <Modal
        isOpen={showPasswordModal}
        onClose={() => {
          setShowPasswordModal(false)
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
          setPasswordError(null)
          setPasswordSuccess(null)
        }}
        title="Change Password"
      >
        <div className="admin-profile-password-modal">
          {passwordError && (
            <div className="admin-profile-password-feedback is-error">
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="admin-profile-password-feedback is-success">
              {passwordSuccess}
            </div>
          )}

          <label>
            Current Password
            <input
              type="password"
              className="dash-filter-input"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              disabled={changingPassword}
            />
          </label>

          <label>
            New Password
            <input
              type="password"
              className="dash-filter-input"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              disabled={changingPassword}
            />
          </label>

          <label>
            Confirm New Password
            <input
              type="password"
              className="dash-filter-input"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              disabled={changingPassword}
            />
          </label>

          <div className="admin-profile-password-actions">
            <button className="dash-btn dash-btn-primary" onClick={handlePasswordChange} disabled={changingPassword}>
              {changingPassword ? 'Changing...' : 'Change Password'}
            </button>
            <button className="dash-btn dash-btn-secondary" onClick={() => setShowPasswordModal(false)} disabled={changingPassword}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default AdminProfilePage
