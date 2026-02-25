import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import Modal from '../../components/common/Modal'
import { FiCalendar, FiEdit2, FiShield, FiTrendingUp } from 'react-icons/fi'
import { getLeavePolicies, updateLeavePolicies } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminLeavePage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [policies, setPolicies] = useState({
    annualLeaveDays: 20,
    sickLeaveDays: 10,
    personalLeaveDays: 7,
    maternityLeaveDays: 90,
    paternityLeaveDays: 15
  })
  const [showPolicyModal, setShowPolicyModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingPolicy, setSavingPolicy] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const [policyForm, setPolicyForm] = useState({
    annualLeaveDays: 20,
    sickLeaveDays: 10,
    personalLeaveDays: 7,
    maternityLeaveDays: 90,
    paternityLeaveDays: 15
  })

  useEffect(() => {
    let mounted = true
    const loadPolicies = async () => {
      try {
        setLoading(true)
        const data = await getLeavePolicies(companyId)
        if (!mounted || !data) return
        setPolicies(data)
        setPolicyForm({
          annualLeaveDays: data.annualLeaveDays ?? 20,
          sickLeaveDays: data.sickLeaveDays ?? 10,
          personalLeaveDays: data.personalLeaveDays ?? 7,
          maternityLeaveDays: data.maternityLeaveDays ?? 90,
          paternityLeaveDays: data.paternityLeaveDays ?? 15
        })
      } catch {
        // keep defaults
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadPolicies()
    return () => { mounted = false }
  }, [companyId])

  const handleSavePolicy = async () => {
    try {
      setSavingPolicy(true)
      setFeedback({ type: '', message: '' })
      const updated = await updateLeavePolicies(companyId, policyForm)
      setPolicies(updated || policyForm)
      setFeedback({ type: 'success', message: 'Leave policies updated successfully.' })
      setShowPolicyModal(false)
    } catch {
      setPolicies(policyForm)
      setFeedback({ type: 'error', message: 'Failed to update leave policies.' })
    } finally {
      setSavingPolicy(false)
    }
  }

  const leaveTypes = [
    { name: 'Annual Leave', days: policies.annualLeaveDays, color: 'primary' },
    { name: 'Sick Leave', days: policies.sickLeaveDays, color: 'red' },
    { name: 'Personal Leave', days: policies.personalLeaveDays, color: 'blue' },
    { name: 'Maternity Leave', days: policies.maternityLeaveDays, color: 'orange' },
    { name: 'Paternity Leave', days: policies.paternityLeaveDays, color: 'green' }
  ]

  const summary = useMemo(() => {
    const total = leaveTypes.reduce((sum, item) => sum + Number(item.days || 0), 0)
    return {
      total,
      count: leaveTypes.length,
      average: leaveTypes.length ? (total / leaveTypes.length).toFixed(1) : 0,
      highest: leaveTypes.reduce((max, item) => (item.days > max.days ? item : max), leaveTypes[0])
    }
  }, [leaveTypes])

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Leave Management</h1>
          <p className="dash-page-subtitle">Configure leave allocations with a clear, modern policy workspace</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-secondary" onClick={() => setShowPolicyModal(true)} disabled={loading}>
            <FiEdit2 /> Edit Policies
          </button>
        </div>
      </div>

      {feedback.message ? <div className={`dash-card admin-leave-feedback ${feedback.type === 'error' ? 'is-error' : 'is-success'}`}>{feedback.message}</div> : null}

      <div className="dash-grid dash-grid-4 admin-leave-stats-grid">
        {leaveTypes.map((type) => (
          <DashboardStatCard key={type.name} title={type.name} value={type.days} icon={FiCalendar} color={type.color} />
        ))}
      </div>

      <div className="dash-grid dash-grid-3 admin-leave-insights-grid">
        <div className="dash-card admin-leave-insight-card">
          <p className="dash-stat-title">Total Leave Pool</p>
          <p className="dash-stat-value">{summary.total} days</p>
        </div>
        <div className="dash-card admin-leave-insight-card">
          <p className="dash-stat-title">Average by Type</p>
          <p className="dash-stat-value">{summary.average} days</p>
        </div>
        <div className="dash-card admin-leave-insight-card">
          <p className="dash-stat-title">Largest Allocation</p>
          <p className="dash-stat-value">{summary.highest?.name || 'N/A'}</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-2 admin-leave-policy-grid">
        <div className="dash-card admin-leave-policy-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Policy Overview</h3>
          </div>
          <div className="dash-grid dash-grid-3 admin-leave-policy-overview-grid">
            <div className="dash-stat-card">
              <p className="dash-stat-title">Total Leave Pool</p>
              <p className="dash-stat-value">{summary.total} days</p>
            </div>
            <div className="dash-stat-card">
              <p className="dash-stat-title">Types Configured</p>
              <p className="dash-stat-value">{summary.count}</p>
            </div>
            <div className="dash-stat-card">
              <p className="dash-stat-title">Largest Allocation</p>
              <p className="dash-stat-value">{summary.highest?.name || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div className="dash-card admin-leave-policy-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Policy Notes & Controls</h3>
          </div>
          <div className="admin-leave-note-list">
            <div className="admin-leave-note-item">
              <FiShield />
              <span>Align leave limits with company policy and local compliance.</span>
            </div>
            <div className="admin-leave-note-item">
              <FiTrendingUp />
              <span>Review allocations periodically based on workforce planning.</span>
            </div>
            <div className="admin-leave-note-item">
              <FiCalendar />
              <span>These settings impact leave balances across all employees.</span>
            </div>
          </div>
          <div className="inline-actions admin-leave-actions-row">
            <button className="btn btn-primary" onClick={() => setShowPolicyModal(true)} disabled={loading}>Update Policy</button>
          </div>
        </div>
      </div>

      <Modal isOpen={showPolicyModal} onClose={() => setShowPolicyModal(false)} title="Edit Leave Policies">
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="leave-annual">Annual Leave Days</label>
            <input id="leave-annual" type="number" min="0" value={policyForm.annualLeaveDays} onChange={(e) => setPolicyForm({ ...policyForm, annualLeaveDays: Number(e.target.value) || 0 })} />
          </div>
          <div className="form-field">
            <label htmlFor="leave-sick">Sick Leave Days</label>
            <input id="leave-sick" type="number" min="0" value={policyForm.sickLeaveDays} onChange={(e) => setPolicyForm({ ...policyForm, sickLeaveDays: Number(e.target.value) || 0 })} />
          </div>
          <div className="form-field">
            <label htmlFor="leave-personal">Personal Leave Days</label>
            <input id="leave-personal" type="number" min="0" value={policyForm.personalLeaveDays} onChange={(e) => setPolicyForm({ ...policyForm, personalLeaveDays: Number(e.target.value) || 0 })} />
          </div>
          <div className="form-field">
            <label htmlFor="leave-maternity">Maternity Leave Days</label>
            <input id="leave-maternity" type="number" min="0" value={policyForm.maternityLeaveDays} onChange={(e) => setPolicyForm({ ...policyForm, maternityLeaveDays: Number(e.target.value) || 0 })} />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="leave-paternity">Paternity Leave Days</label>
            <input id="leave-paternity" type="number" min="0" value={policyForm.paternityLeaveDays} onChange={(e) => setPolicyForm({ ...policyForm, paternityLeaveDays: Number(e.target.value) || 0 })} />
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleSavePolicy} disabled={savingPolicy}>
              {savingPolicy ? 'Saving...' : 'Save'}
            </button>
            <button className="btn btn-ghost" onClick={() => setShowPolicyModal(false)} disabled={savingPolicy}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
