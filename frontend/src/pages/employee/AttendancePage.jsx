import { useCallback, useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiClock, FiCalendar, FiTrendingUp } from 'react-icons/fi'
import { getMyAttendance, getTodayAttendance } from '../../services/attendanceService'
import { getShiftRoster } from '../../services/shiftRosterService'
import { useAuth } from '../../hooks/useAuth'
import { enhanceAttendanceRows, extractListPayload } from '../../utils/attendanceUtils'

function AttendancePage() {
  const { auth } = useAuth()
  const user = auth?.user || null
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const loadAttendanceData = useCallback(async ({ silent = false } = {}) => {
    try {
      if (silent) setRefreshing(true)
      else setLoading(true)
      setError(null)
      const [records, today, roster] = await Promise.all([
        getMyAttendance(),
        getTodayAttendance().catch(() => null),
        getShiftRoster({ role: user?.role, user }).catch(() => [])
      ])

      const normalizedRecords = enhanceAttendanceRows(extractListPayload(records), {
        shiftRoster: extractListPayload(roster)
      })

      setAttendanceRecords(normalizedRecords)
      setTodayAttendance(today)
    } catch (err) {
      console.error('Attendance load error:', err)
      setError(`Failed to load attendance data: ${err.response?.data?.message || err.message || 'Please check if backend is running'}`)
      setAttendanceRecords([])
      setTodayAttendance(null)
    } finally {
      if (silent) setRefreshing(false)
      else setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadAttendanceData()
    const timer = setInterval(() => {
      loadAttendanceData({ silent: true })
    }, 60000)
    return () => clearInterval(timer)
  }, [loadAttendanceData])

  const calculateMonthlyPercentage = () => {
    if (attendanceRecords.length === 0) return 0
    const presentDays = attendanceRecords.filter(r => r.status === 'Present' || r.status === 'Late').length
    return ((presentDays / attendanceRecords.length) * 100).toFixed(1)
  }

  const calculateOvertimeHours = () => {
    // Simple calculation - can be enhanced
    return attendanceRecords.reduce((total, record) => {
      if (record.workHours && record.workHours !== '-') {
        const hours = parseInt(record.workHours.split('h')[0] || 0)
        if (hours > 8) return total + (hours - 8)
      }
      return total
    }, 0)
  }

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'checkIn', label: 'Check-In', sortable: false },
    { key: 'checkOut', label: 'Check-Out', sortable: false },
    { key: 'shiftWindow', label: 'Shift', sortable: false },
    { key: 'workHours', label: 'Work Hours', sortable: false },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Attendance Module</h1></div>
      {refreshing && !loading ? <p className="dash-text-muted">Refreshing attendance...</p> : null}
      
      {error && (
        <div className="dash-card" style={{ backgroundColor: '#fee', borderLeftColor: '#dc3545' }}>
          <p style={{ color: '#dc3545' }}>{error}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard 
          title="Today Status" 
          value={todayAttendance ? todayAttendance.status : 'Not Checked In'} 
          icon={FiCalendar} 
          color="green" 
        />
        <DashboardStatCard 
          title="Monthly Attendance" 
          value={`${calculateMonthlyPercentage()}%`} 
          icon={FiTrendingUp} 
          color="primary" 
        />
        <DashboardStatCard 
          title="Overtime Hours" 
          value={`${calculateOvertimeHours()}h`} 
          icon={FiClock} 
          color="orange" 
        />
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Attendance Calendar & Monthly Report</h3>
        {loading ? (
          <p>Loading attendance records...</p>
        ) : (
          <DataTable columns={columns} data={attendanceRecords} searchable={false} pageSize={10} />
        )}
      </div>
    </DashboardLayout>
  )
}

export default AttendancePage
