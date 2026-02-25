import { useEffect, useRef, useState } from 'react'
import { FiCamera, FiTrash2 } from 'react-icons/fi'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import { useAuth } from '../../hooks/useAuth'
import { getCurrentUser, updateCurrentUser, changePassword } from '../../services/userService'
import '../../styles/manager-profile-page.css'

const resolveProfileImage = (userData, storedImage) => {
  return userData?.profileImage || userData?.avatarUrl || userData?.photoUrl || storedImage || ''
}

const getInitials = (name) => {
  const chunks = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (chunks.length === 0) return 'M'
  if (chunks.length === 1) return chunks[0].slice(0, 1).toUpperCase()
  return `${chunks[0].slice(0, 1)}${chunks[1].slice(0, 1)}`.toUpperCase()
}

function ManagerProfilePage() {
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

  const profileStorageKey = `worksphere_manager_profile_photo_${authUser?.id || authUser?.email || 'manager'}`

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
        department: userData?.department || userData?.departmentId || authUser?.department || authUser?.departmentId || '',
        role: userData?.roleId || authUser?.role || '',
        phone: userData?.phone || '',
        address: userData?.address || '',
        bankAccountName: userData?.bankAccountName || '',
        bankName: userData?.bankName || '',
        bankAccountNumber: userData?.bankAccountNumber || userData?.bankAccountMasked || '',
        bankIfscCode: userData?.bankIfscCode || userData?.bankIfsc || '',
        profileImage: resolveProfileImage(userData, storedImage)
      })
    } catch (err) {
      console.error('Manager profile load error:', err)
      const storedImage = localStorage.getItem(profileStorageKey)
      setProfile({
        id: authUser?.id,
        name: authUser?.name || '',
        email: authUser?.email || '',
        department: authUser?.department || '',
        role: authUser?.role || '',
        phone: '',
        address: '',
        bankAccountName: '',
        bankName: '',
        bankAccountNumber: '',
        bankIfscCode: '',
        profileImage: storedImage || ''
      })
      setError(err?.response?.data?.message || err?.message || 'Failed to load manager profile')
    } finally {
      setLoading(false)
    }
  }

  const onChange = (event) => {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async () => {
    try {
      setSaving(true)
      setError(null)
      setSuccess(null)
      await updateCurrentUser({
        name: profile?.name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        address: profile?.address || '',
        bankAccountName: profile?.bankAccountName || '',
        bankName: profile?.bankName || '',
        bankAccountNumber: profile?.bankAccountNumber || '',
        bankIfscCode: profile?.bankIfscCode || '',
        roleId: profile?.role || '',
        profileImage: profile?.profileImage || ''
      })
      localStorage.setItem(profileStorageKey, profile?.profileImage || '')
      setSuccess('Manager profile saved successfully!')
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
        <div className="dash-page-header"><h1 className="dash-page-title">Manager Profile</h1></div>
        <div className="dash-card"><p>Loading manager profile...</p></div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-profile-header">
        <div>
          <h1 className="dash-page-title">Manager Profile</h1>
          <p className="dash-page-subtitle">Modern profile center with personal details, secure account controls, and profile picture</p>
        </div>
      </div>

      {error && (
        <div className="dash-card manager-profile-feedback is-error">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card manager-profile-feedback is-success">
          <p>{success}</p>
        </div>
      )}

      <div className="dash-card manager-profile-hero-card">
        <div className="manager-profile-hero">
          <div className="manager-profile-avatar-wrap">
            {profile?.profileImage ? (
              <img src={profile.profileImage} alt="Manager profile" className="manager-profile-avatar" />
            ) : (
              <div className="manager-profile-avatar manager-profile-avatar-placeholder">{getInitials(profile?.name)}</div>
            )}
          </div>
          <div className="manager-profile-hero-meta">
            <h3>{profile?.name || 'Manager'}</h3>
            <p>{profile?.email || 'No email available'}</p>
            <span>{profile?.department || 'Department'} • {profile?.role || 'Manager'}</span>
          </div>
          <div className="manager-profile-hero-actions">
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
          <label>Department<input className="dash-filter-input" name="department" value={profile?.department || ''} disabled /></label>
          <label>Role<input className="dash-filter-input" name="role" value={profile?.role || ''} disabled /></label>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Contact Information</h3>
        <div className="dash-grid dash-grid-2">
          <label>Phone<input className="dash-filter-input" name="phone" value={profile?.phone || ''} onChange={onChange} /></label>
          <label>Address<input className="dash-filter-input" name="address" value={profile?.address || ''} onChange={onChange} /></label>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Bank Account Details</h3>
        <div className="dash-grid dash-grid-2">
          <label>Account Holder Name<input className="dash-filter-input" name="bankAccountName" value={profile?.bankAccountName || ''} onChange={onChange} /></label>
          <label>Bank Name<input className="dash-filter-input" name="bankName" value={profile?.bankName || ''} onChange={onChange} /></label>
          <label>Account Number<input className="dash-filter-input" name="bankAccountNumber" value={profile?.bankAccountNumber || ''} onChange={onChange} /></label>
          <label>IFSC / Routing Code<input className="dash-filter-input" name="bankIfscCode" value={profile?.bankIfscCode || ''} onChange={onChange} /></label>
        </div>
      </div>

      <div className="dash-card">
        <div className="manager-profile-footer-actions">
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
        <div className="manager-profile-password-modal">
          {passwordError && (
            <div className="manager-profile-password-feedback is-error">
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="manager-profile-password-feedback is-success">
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

          <div className="manager-profile-password-actions">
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

export default ManagerProfilePage
