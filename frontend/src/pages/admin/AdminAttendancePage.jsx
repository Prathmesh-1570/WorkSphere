import React, { useCallback, useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { Area, AreaChart, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { FiActivity, FiClock, FiShield, FiUsers } from 'react-icons/fi'
import { getAttendanceLogs, getAttendancePolicies, getAttendanceReport, updateAttendancePolicies } from '../../services/adminService'
import { getShiftRoster } from '../../services/shiftRosterService'
import { enhanceAttendanceRows, extractListPayload } from '../../utils/attendanceUtils'
import { useAuth } from '../../hooks/useAuth'

const DEFAULT_POLICY = {
  workStartTime: '09:00',
  workEndTime: '18:00',
  breakDuration: 60,
  overtimeThreshold: 8,
  lateMarginMinutes: 15
}

function parseMapLikeString(raw) {
  if (!raw || typeof raw !== 'string') return {}
  const cleaned = raw.trim()
  if (!cleaned.startsWith('{') || !cleaned.endsWith('}')) return {}

  const body = cleaned.slice(1, -1).trim()
  if (!body) return {}

  return body
    .split(',')
    .map((entry) => entry.trim())
    .reduce((acc, entry) => {
      const separator = entry.indexOf('=')
      if (separator <= 0) return acc
      const key = entry.slice(0, separator).trim()
      const value = entry.slice(separator + 1).trim()
      if (!key) return acc
      acc[key] = value
      return acc
    }, {})
}

function normalizePolicyValue(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  if (typeof fallback === 'number') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : fallback
  }
  return String(value)
}

function normalizeAttendancePolicy(payload) {
  if (!payload) return { ...DEFAULT_POLICY }

  const source = payload.attendanceRules ? parseMapLikeString(payload.attendanceRules) : payload

  return {
    workStartTime: normalizePolicyValue(source.workStartTime, DEFAULT_POLICY.workStartTime),
    workEndTime: normalizePolicyValue(source.workEndTime, DEFAULT_POLICY.workEndTime),
    breakDuration: normalizePolicyValue(source.breakDuration, DEFAULT_POLICY.breakDuration),
    overtimeThreshold: normalizePolicyValue(source.overtimeThreshold, DEFAULT_POLICY.overtimeThreshold),
    lateMarginMinutes: normalizePolicyValue(source.lateMarginMinutes, DEFAULT_POLICY.lateMarginMinutes)
  }
}

export default function AdminAttendancePage() {
  const { auth } = useAuth()
  const user = auth?.user || null
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [policies, setPolicies] = useState(DEFAULT_POLICY)
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [attendanceLogs, setAttendanceLogs] = useState([])
  const [showPolicyModal, setShowPolicyModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingPolicy, setSavingPolicy] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')

  const [policyForm, setPolicyForm] = useState(DEFAULT_POLICY)

  const fetchAttendanceData = useCallback(async ({ silent = false, rethrowOnError = false } = {}) => {
    try {
      if (silent) setRefreshing(true)
      else setLoading(true)

      const [policyResult, reportResult, logsResult, rosterResult] = await Promise.allSettled([
        getAttendancePolicies(companyId),
        getAttendanceReport(companyId),
        getAttendanceLogs(companyId),
        getShiftRoster({ role: user?.role, user })
      ])

      const policyData = policyResult.status === 'fulfilled' ? policyResult.value : null
      const reportData = reportResult.status === 'fulfilled' ? reportResult.value : []
      const logsData = logsResult.status === 'fulfilled' ? logsResult.value : []
      const rosterData = rosterResult.status === 'fulfilled' ? rosterResult.value : []

      const nextPolicies = normalizeAttendancePolicy(policyData)
      setPolicies(nextPolicies)
      setPolicyForm(nextPolicies)
      setAttendanceRecords(extractListPayload(reportData))

      const baseLogs = extractListPayload(logsData)
        .filter((row) => String(row?.role || '').toUpperCase() !== 'ADMIN')

      const normalizedLogs = enhanceAttendanceRows(baseLogs, {
        shiftRoster: extractListPayload(rosterData),
        breakMinutes: Number(nextPolicies.breakDuration || 0)
      })

      setAttendanceLogs(normalizedLogs)
    } catch {
      setAttendanceRecords([])
      setAttendanceLogs([])
      if (rethrowOnError) {
        throw new Error('Failed to load attendance data')
      }
    } finally {
      if (silent) setRefreshing(false)
      else setLoading(false)
    }
  }, [companyId, user])

  useEffect(() => {
    fetchAttendanceData()
    const timer = setInterval(() => {
      fetchAttendanceData({ silent: true })
    }, 60000)
    return () => clearInterval(timer)
  }, [fetchAttendanceData])

  const handleSavePolicy = async () => {
    try {
      setSavingPolicy(true)
      setFeedback({ type: '', message: '' })
      await updateAttendancePolicies(companyId, policyForm)
      setPolicies(policyForm)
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
    const total = totals.present + totals.absent
    const attendanceRate = total > 0 ? ((totals.present / total) * 100).toFixed(1) : '0.0'
    return { ...totals, total, attendanceRate }
  }, [attendanceRecords])

  const logsSummary = useMemo(() => {
    const totals = attendanceLogs.reduce((acc, row) => {
      const status = String(row.status || '').toLowerCase()
      if (status === 'present') acc.present += 1
      else if (status === 'late') acc.late += 1
      else if (status === 'half day') acc.halfDay += 1
      else acc.absent += 1

      const role = String(row.role || '').toUpperCase()
      if (role === 'MANAGER') acc.managers += 1
      return acc
    }, { present: 0, late: 0, absent: 0, halfDay: 0, managers: 0 })
    return totals
  }, [attendanceLogs])

  const filteredLogs = useMemo(() => {
    const query = String(search || '').toLowerCase()
    return attendanceLogs.filter((row) => {
      const byRole = roleFilter === 'ALL' || String(row.role || '').toUpperCase() === roleFilter
      const byDate = !dateFilter || String(row.date || '').startsWith(dateFilter)
      const bySearch = !query || [row.name, row.email, row.userId, row.role, row.status]
        .some((value) => String(value || '').toLowerCase().includes(query))
      return byRole && byDate && bySearch
    })
  }, [attendanceLogs, search, roleFilter, dateFilter])

  const statusType = (status) => {
    const normalized = String(status || '').toLowerCase()
    if (normalized === 'present') return 'success'
    if (normalized === 'late') return 'warning'
    if (normalized === 'half day') return 'default'
    return 'danger'
  }

  const trendColumns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'present', label: 'Present', sortable: true },
    { key: 'absent', label: 'Absent', sortable: true },
    { key: 'late', label: 'Late', sortable: true }
  ]

  const logColumns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (value) => {
        const role = String(value || 'EMPLOYEE').toUpperCase()
        const type = role === 'ADMIN' ? 'default' : role === 'MANAGER' ? 'warning' : 'success'
        return <Badge text={role} type={type} />
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge text={String(value || 'Absent')} type={statusType(value)} />
    },
    { key: 'checkIn', label: 'Check In', sortable: true, render: (value) => value || '-' },
    { key: 'checkOut', label: 'Check Out', sortable: true, render: (value) => value || '-' },
    { key: 'shiftWindow', label: 'Shift', sortable: true, render: (value) => value || '-' },
    { key: 'workHours', label: 'Work Hours', sortable: true, render: (value) => value || '-' },
    { key: 'email', label: 'Email', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Attendance Management</h1>
          <p className="dash-page-subtitle">Monitor overall attendance for managers and employees, optimize policies, and spot trends quickly</p>
        </div>
        <div className="dash-page-actions">
          <button className="btn btn-secondary" onClick={() => setShowPolicyModal(true)}>Edit Policies</button>
        </div>
      </div>

      {feedback.message ? <div className={`dash-card admin-attendance-feedback ${feedback.type === 'error' ? 'is-error' : 'is-success'}`}>{feedback.message}</div> : null}
      <div className="dash-grid dash-grid-4 admin-attendance-summary-grid">
        <div className="dash-stat-card admin-attendance-stat-card">
          <div className="admin-attendance-stat-icon"><FiUsers /></div>
          <p className="dash-stat-title">Total Present</p>
          <p className="dash-stat-value">{summary.present}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <div className="admin-attendance-stat-icon"><FiClock /></div>
          <p className="dash-stat-title">Total Absent</p>
          <p className="dash-stat-value">{summary.absent}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <div className="admin-attendance-stat-icon"><FiActivity /></div>
          <p className="dash-stat-title">Late Entries</p>
          <p className="dash-stat-value">{summary.late}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <div className="admin-attendance-stat-icon"><FiShield /></div>
          <p className="dash-stat-title">Attendance Rate</p>
          <p className="dash-stat-value">{summary.attendanceRate}%</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-4 admin-attendance-logs-summary-grid">
        <div className="dash-stat-card admin-attendance-stat-card">
          <p className="dash-stat-title">Present Logs</p>
          <p className="dash-stat-value">{logsSummary.present}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <p className="dash-stat-title">Late Logs</p>
          <p className="dash-stat-value">{logsSummary.late}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <p className="dash-stat-title">Manager Logs</p>
          <p className="dash-stat-value">{logsSummary.managers}</p>
        </div>
        <div className="dash-stat-card admin-attendance-stat-card">
          <p className="dash-stat-title">Workforce Logs</p>
          <p className="dash-stat-value">{attendanceLogs.length}</p>
        </div>
      </div>

      <div className="dash-card admin-attendance-section-card admin-attendance-policy-card">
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

      <div className="dash-grid dash-grid-2 admin-attendance-analytics-grid">
        <div className="dash-card admin-attendance-section-card admin-attendance-trend-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Attendance Trend</h3>
          </div>
          {loading ? (
            <p>Loading attendance data...</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={attendanceRecords}>
                <defs>
                  <linearGradient id="presentFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="lateFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" style={{ fontSize: '12px' }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="present" stroke="#16a34a" fill="url(#presentFill)" strokeWidth={2.5} name="Present" />
                <Area type="monotone" dataKey="late" stroke="#f59e0b" fill="url(#lateFill)" strokeWidth={2} name="Late" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="dash-card admin-attendance-section-card admin-attendance-breakdown-card">
          <div className="dash-card-header">
            <h3 className="dash-card-title">Daily Breakdown</h3>
          </div>
          {loading ? <p>Loading attendance records...</p> : <DataTable columns={trendColumns} data={attendanceRecords} />}
        </div>
      </div>

      <div className="dash-card admin-attendance-section-card admin-attendance-logs-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Detailed Check-In / Check-Out Logs <span className="admin-count-chip">{filteredLogs.length}</span></h3>
        </div>
        <div className="dash-page-actions admin-attendance-log-filters">
          <div className="dash-table-search">
            <input
              className="dash-table-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, role, status"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="ALL">All Roles</option>
            <option value="MANAGER">Manager</option>
            <option value="EMPLOYEE">Employee</option>
          </select>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
        {loading ? <p>Loading detailed logs...</p> : <DataTable columns={logColumns} data={filteredLogs} searchable={false} pageSize={12} />}
      </div>

      <div className="dash-card admin-attendance-section-card admin-attendance-mix-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Attendance Mix</h3>
        </div>
        {loading ? (
          <p>Loading attendance mix...</p>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={attendanceRecords}>
              <defs>
                <linearGradient id="barPresent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity={0.65} />
                </linearGradient>
                <linearGradient id="barLate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#d97706" stopOpacity={0.65} />
                </linearGradient>
                <linearGradient id="barAbsent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity={0.65} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" style={{ fontSize: '12px' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" stackId="a" fill="url(#barPresent)" radius={[8, 8, 0, 0]} name="Present" />
              <Bar dataKey="late" stackId="a" fill="url(#barLate)" radius={[8, 8, 0, 0]} name="Late" />
              <Bar dataKey="absent" stackId="a" fill="url(#barAbsent)" radius={[8, 8, 0, 0]} name="Absent" />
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
