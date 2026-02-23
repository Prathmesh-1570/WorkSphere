import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getAttendancePolicies, getAttendanceReport, updateAttendancePolicies } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminAttendancePage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [policies, setPolicies] = useState({
    workStartTime: '09:00',
    workEndTime: '18:00',
    breakDuration: 60,
    overtimeThreshold: 8,
    lateMarginMinutes: 15
  })
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [showPolicyModal, setShowPolicyModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingPolicy, setSavingPolicy] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const [policyForm, setPolicyForm] = useState({
    workStartTime: '09:00',
    workEndTime: '18:00',
    breakDuration: 60,
    overtimeThreshold: 8,
    lateMarginMinutes: 15
  })

  useEffect(() => {
    let mounted = true
    const loadData = async () => {
      try {
        setLoading(true)
        const [policyData, reportData] = await Promise.all([
          getAttendancePolicies(companyId),
          getAttendanceReport(companyId)
        ])
        if (!mounted) return
        const nextPolicies = policyData || {}
        setPolicies(nextPolicies)
        setPolicyForm({
          workStartTime: nextPolicies.workStartTime || '09:00',
          workEndTime: nextPolicies.workEndTime || '18:00',
          breakDuration: nextPolicies.breakDuration ?? 60,
          overtimeThreshold: nextPolicies.overtimeThreshold ?? 8,
          lateMarginMinutes: nextPolicies.lateMarginMinutes ?? 15
        })
        setAttendanceRecords(Array.isArray(reportData) ? reportData : [])
      } catch {
        if (!mounted) return
        setAttendanceRecords([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadData()
    return () => { mounted = false }
  }, [companyId])

  const handleSavePolicy = async () => {
    try {
      setSavingPolicy(true)
      setFeedback({ type: '', message: '' })
      const updated = await updateAttendancePolicies(companyId, policyForm)
      setPolicies(updated || policyForm)
      setFeedback({ type: 'success', message: 'Attendance policies updated successfully.' })
      setShowPolicyModal(false)
    } catch {
      setPolicies(policyForm)
      setFeedback({ type: 'error', message: 'Failed to update attendance policies.' })
    } finally {
      setSavingPolicy(false)
    }
  }

  const summary = useMemo(() => {
    const totals = attendanceRecords.reduce(
      (acc, row) => {
        acc.present += Number(row.present || 0)
        acc.absent += Number(row.absent || 0)
        acc.late += Number(row.late || 0)
        return acc
      },
      { present: 0, absent: 0, late: 0 }
    )
    const total = totals.present + totals.absent + totals.late
    const attendanceRate = total > 0 ? ((totals.present / total) * 100).toFixed(1) : '0.0'
    return { ...totals, total, attendanceRate }
  }, [attendanceRecords])

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'present', label: 'Present', sortable: true },
    { key: 'absent', label: 'Absent', sortable: true },
    { key: 'late', label: 'Late', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Attendance Management</h1>
          <p className="dash-page-subtitle">Monitor attendance, optimize policies, and spot trends quickly</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-secondary" onClick={() => setShowPolicyModal(true)}>Edit Policies</button>
        </div>
      </div>

      {feedback.message ? <div className="dash-card">{feedback.message}</div> : null}

      <div className="dash-grid dash-grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="dash-stat-card">
          <p className="dash-stat-title">Total Present</p>
          <p className="dash-stat-value">{summary.present}</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-title">Total Absent</p>
          <p className="dash-stat-value">{summary.absent}</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-title">Late Entries</p>
          <p className="dash-stat-value">{summary.late}</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-title">Attendance Rate</p>
          <p className="dash-stat-value">{summary.attendanceRate}%</p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Policy Overview</h3>
        </div>
        <div className="dash-grid dash-grid-3" style={{ marginBottom: 0 }}>
          <div className="dash-stat-card">
            <p className="dash-stat-title">Work Start</p>
            <p className="dash-stat-value">{policies.workStartTime}</p>
          </div>
          <div className="dash-stat-card">
            <p className="dash-stat-title">Work End</p>
            <p className="dash-stat-value">{policies.workEndTime}</p>
          </div>
          <div className="dash-stat-card">
            <p className="dash-stat-title">Break Duration</p>
            <p className="dash-stat-value">{policies.breakDuration} min</p>
          </div>
          <div className="dash-stat-card">
            <p className="dash-stat-title">Overtime Threshold</p>
            <p className="dash-stat-value">{policies.overtimeThreshold} hrs</p>
          </div>
          <div className="dash-stat-card">
            <p className="dash-stat-title">Late Margin</p>
            <p className="dash-stat-value">{policies.lateMarginMinutes} min</p>
          </div>
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Attendance Trend</h3>
          </div>
          {loading ? (
            <p>Loading attendance data...</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={attendanceRecords}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" style={{ fontSize: '12px' }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#16a34a" strokeWidth={2} name="Present" />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="Absent" />
                <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} name="Late" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Daily Breakdown</h3>
          </div>
          {loading ? <p>Loading attendance records...</p> : <DataTable columns={columns} data={attendanceRecords} />}
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Attendance Mix</h3>
        </div>
        {loading ? (
          <p>Loading attendance mix...</p>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={attendanceRecords}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" style={{ fontSize: '12px' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" stackId="a" fill="#22c55e" name="Present" />
              <Bar dataKey="late" stackId="a" fill="#f59e0b" name="Late" />
              <Bar dataKey="absent" stackId="a" fill="#ef4444" name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <Modal isOpen={showPolicyModal} onClose={() => setShowPolicyModal(false)} title="Edit Attendance Policies">
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="policy-start">Work Start Time</label>
            <input id="policy-start" type="time" value={policyForm.workStartTime} onChange={(e) => setPolicyForm({ ...policyForm, workStartTime: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="policy-end">Work End Time</label>
            <input id="policy-end" type="time" value={policyForm.workEndTime} onChange={(e) => setPolicyForm({ ...policyForm, workEndTime: e.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="policy-break">Break Duration (mins)</label>
            <input
              id="policy-break"
              type="number"
              min="0"
              value={policyForm.breakDuration}
              onChange={(e) => setPolicyForm({ ...policyForm, breakDuration: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="policy-overtime">Overtime Threshold (hrs)</label>
            <input
              id="policy-overtime"
              type="number"
              min="0"
              value={policyForm.overtimeThreshold}
              onChange={(e) => setPolicyForm({ ...policyForm, overtimeThreshold: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="policy-late">Late Margin (mins)</label>
            <input
              id="policy-late"
              type="number"
              min="0"
              value={policyForm.lateMarginMinutes}
              onChange={(e) => setPolicyForm({ ...policyForm, lateMarginMinutes: Number(e.target.value) || 0 })}
            />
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
