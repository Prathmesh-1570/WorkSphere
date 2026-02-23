import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import { useAuth } from '../../hooks/useAuth'
import { getCurrentUser, updateCurrentUser, changePassword } from '../../services/userService'

function ManagerProfilePage() {
  const { user: authUser } = useAuth()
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

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      const userData = await getCurrentUser()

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
        bankIfscCode: userData?.bankIfscCode || userData?.bankIfsc || ''
      })
    } catch (err) {
      console.error('Manager profile load error:', err)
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
        bankIfscCode: ''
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
        roleId: profile?.role || ''
      })
      setSuccess('Manager profile saved successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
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
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Manager Profile</h1>
          <p className="dash-page-subtitle">Manager personal, contact, and banking details</p>
        </div>
      </div>

      {error && (
        <div className="dash-card" style={{ backgroundColor: '#fee', borderLeftColor: '#dc3545' }}>
          <p style={{ color: '#dc3545' }}>{error}</p>
        </div>
      )}

      {success && (
        <div className="dash-card" style={{ backgroundColor: '#efe', borderLeftColor: '#28a745' }}>
          <p style={{ color: '#28a745' }}>{success}</p>
        </div>
      )}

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
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {passwordError && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fee', color: '#dc3545', borderRadius: '4px' }}>
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div style={{ padding: '0.75rem', backgroundColor: '#efe', color: '#28a745', borderRadius: '4px' }}>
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

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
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
