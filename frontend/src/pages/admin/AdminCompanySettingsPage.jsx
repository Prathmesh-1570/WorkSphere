import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { getCompanySettings, updateCompanySettings } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminCompanySettingsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [settings, setSettings] = useState({})
  const [editable, setEditable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const [formData, setFormData] = useState({
    companyName: '',
    timeZone: 'IST',
    currency: 'USD'
  })

  useEffect(() => {
    let mounted = true
    const loadSettings = async () => {
      try {
        setLoading(true)
        const data = await getCompanySettings(companyId)
        if (!mounted) return
        const next = data || {}
        setSettings(next)
        setFormData({
          companyName: next.companyName || '',
          timeZone: next.timeZone || 'IST',
          currency: next.currency || 'USD'
        })
      } catch {
        if (!mounted) return
        setSettings({ companyName: '', timeZone: 'IST', currency: 'USD', employeeCount: 0, managerCount: 0 })
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadSettings()
    return () => { mounted = false }
  }, [companyId])

  const handleSave = async () => {
    try {
      setSaving(true)
      setFeedback({ type: '', message: '' })
      const updated = await updateCompanySettings(companyId, formData)
      setSettings(updated || { ...settings, ...formData })
      setFeedback({ type: 'success', message: 'Company settings updated successfully.' })
    } catch {
      setSettings({ ...settings, ...formData })
      setFeedback({ type: 'error', message: 'Failed to update company settings.' })
    }
    setEditable(false)
    setSaving(false)
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Company Settings</h1>
          <p className="dash-page-subtitle">Manage company information and preferences</p>
        </div>
        <div className="dash-page-actions">
          {!editable ? (
            <button className="btn btn-secondary" onClick={() => setEditable(true)}>Edit Settings</button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>Save</button>
              <button className="btn btn-ghost" onClick={() => setEditable(false)} disabled={saving}>Cancel</button>
            </>
          )}
        </div>
      </div>

      {feedback.message ? <div className="dash-card">{feedback.message}</div> : null}

      <div className="dash-card" style={{ maxWidth: '720px' }}>
        <div className="dash-card-header">
          <h3 className="dash-card-title">Company Information</h3>
        </div>
        {loading ? (
          <p>Loading company settings...</p>
        ) : (
          <div className="form-grid two-columns">
            <div className="form-field">
              <label htmlFor="company-name">Company Name</label>
              <input
                id="company-name"
                value={editable ? formData.companyName : settings.companyName || ''}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                disabled={!editable}
              />
            </div>
            <div className="form-field">
              <label htmlFor="company-timezone">Time Zone</label>
              <select
                id="company-timezone"
                value={editable ? formData.timeZone : settings.timeZone || 'IST'}
                onChange={(e) => setFormData({ ...formData, timeZone: e.target.value })}
                disabled={!editable}
              >
                <option>EST</option>
                <option>CST</option>
                <option>MST</option>
                <option>PST</option>
                <option>GMT</option>
                <option>IST</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="company-currency">Currency</label>
              <select
                id="company-currency"
                value={editable ? formData.currency : settings.currency || 'USD'}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                disabled={!editable}
              >
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
                <option>INR</option>
                <option>CAD</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="company-id">Company ID</label>
              <input id="company-id" value={companyId} disabled />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

