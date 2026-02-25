import { useCallback, useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { getManagerAttendance, getManagerTeam } from '../../services/managerService'
import { useAuth } from '../../hooks/useAuth'
import { getShiftRoster } from '../../services/shiftRosterService'
import { enhanceAttendanceRows, extractListPayload } from '../../utils/attendanceUtils'
import '../../styles/manager-attendance-page.css'

function ManagerAttendancePage() {
  const { auth } = useAuth()
  const user = auth?.user || null
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')

  const loadAttendance = useCallback(async ({ silent = false } = {}) => {
    try {
      if (silent) setRefreshing(true)
      else setLoading(true)

      const [data, team, roster] = await Promise.all([
        getManagerAttendance(),
        getManagerTeam().catch(() => []),
        getShiftRoster({ role: user?.role, user }).catch(() => [])
      ])

      const teamMap = new Map()
      extractListPayload(team).forEach((member) => {
        const resolvedName = member?.name || member?.employeeName || member?.fullName
        if (!resolvedName) return
        if (member?.id) teamMap.set(String(member.id), resolvedName)
        if (member?.employeeId) teamMap.set(String(member.employeeId), resolvedName)
        if (member?.userId) teamMap.set(String(member.userId), resolvedName)
      })

      const attendanceRows = extractListPayload(data)

      const normalizedRows = attendanceRows.map((item) => ({
            ...item,
            date: item.date || item.attendanceDate || '-',
            employeeId: String(item.userId || item.employeeId || '-'),
            employeeName:
              item.name
              || item.employeeName
              || item.userName
              || teamMap.get(String(item.userId || item.employeeId || ''))
              || 'Employee',
            status: String(item.status || 'Absent'),
            checkInTime: item.checkIn || item.checkInTime || '',
            checkOutTime: item.checkOut || item.checkOutTime || '',
            hoursWorked: item.workHours || item.hoursWorked || ''
          }))

      const enriched = enhanceAttendanceRows(normalizedRows, {
        shiftRoster: extractListPayload(roster)
      }).map((item) => ({
        ...item,
        checkInTime: item.checkIn || '-',
        checkOutTime: item.checkOut || '-',
        hoursWorked: item.workHours || '-'
      }))

      setAttendance(enriched)
    } catch (err) {
      console.error('Failed to load attendance:', err)
      setAttendance([])
    } finally {
      if (silent) setRefreshing(false)
      else setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadAttendance()
    const timer = setInterval(() => {
      loadAttendance({ silent: true })
    }, 60000)
    return () => clearInterval(timer)
  }, [loadAttendance])

  const today = new Date().toISOString().slice(0, 10)
  const statsDate = dateFilter || today

  const summary = useMemo(() => {
    const dailyRows = attendance.filter((item) => String(item.date || '').startsWith(statsDate))
    const total = dailyRows.length
    const present = dailyRows.filter((item) => String(item.status || '').toLowerCase() === 'present').length
    const late = dailyRows.filter((item) => String(item.status || '').toLowerCase() === 'late').length
    const absent = dailyRows.filter((item) => String(item.status || '').toLowerCase().includes('absent')).length
    return { total, present, late, absent }
  }, [attendance, statsDate])

  const filteredAttendance = useMemo(() => {
    return attendance.filter((item) => {
      const matchesStatus = statusFilter === 'ALL' || String(item.status || '').toUpperCase() === statusFilter
      const normalizedDate = String(item.date || '')
      const matchesDate = !dateFilter || normalizedDate === dateFilter || normalizedDate.startsWith(dateFilter)
      return matchesStatus && matchesDate
    })
  }, [attendance, statusFilter, dateFilter])

  const getStatusType = (status) => {
    const normalized = String(status || '').toLowerCase()
    if (normalized === 'present') return 'success'
    if (normalized === 'late') return 'warning'
    if (normalized.includes('absent')) return 'danger'
    return 'default'
  }

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    {
      key: 'employeeName',
      label: 'Employee',
      sortable: true,
      render: (_, row) => (
        <div className="manager-attendance-employee-cell">
          <strong>{row.employeeName}</strong>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <Badge text={value || 'Absent'} type={getStatusType(value)} />
    },
    { key: 'checkInTime', label: 'Check In', sortable: true },
    { key: 'checkOutTime', label: 'Check Out', sortable: true },
    { key: 'shiftWindow', label: 'Shift', sortable: true },
    { key: 'hoursWorked', label: 'Hours', sortable: true }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Attendance Management</h1>
        </div>
        <div className="dash-card">
          <p>Loading attendance records...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header manager-attendance-header">
        <div>
          <h1 className="dash-page-title">Attendance Management</h1>
          <p className="dash-page-subtitle">Enhanced team attendance records with clear employee status visibility</p>
        </div>
      </div>
      {refreshing ? <p className="dash-text-muted">Refreshing team attendance...</p> : null}

      <div className="dash-card manager-attendance-summary-card">
        <div className="manager-attendance-summary-chips">
          <span className="manager-attendance-chip">Stats Date: {statsDate}</span>
          <span className="manager-attendance-chip">Total: {summary.total}</span>
          <span className="manager-attendance-chip is-success">Present: {summary.present}</span>
          <span className="manager-attendance-chip is-warning">Late: {summary.late}</span>
          <span className="manager-attendance-chip is-danger">Absent: {summary.absent}</span>
        </div>
      </div>

      <div className="dash-card manager-attendance-filter-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Filter</h3></div>
        <div className="manager-attendance-filter-controls">
          <div className="manager-attendance-filter-field">
            <label htmlFor="attendance-status-filter">Status</label>
            <select id="attendance-status-filter" className="dash-filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="ALL">All Status</option>
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
              <option value="ABSENT">Absent</option>
            </select>
          </div>
          <div className="manager-attendance-filter-field">
            <label htmlFor="attendance-date-filter">Date</label>
            <input
              id="attendance-date-filter"
              type="date"
              className="dash-filter-input"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </div>
          <small>Showing {filteredAttendance.length} records</small>
        </div>
      </div>

      <div className="dash-card manager-attendance-table-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Team attendance records</h3></div>
        <DataTable columns={columns} data={filteredAttendance} searchable pageSize={10} />
      </div>
    </DashboardLayout>
  )
}

export default ManagerAttendancePage
