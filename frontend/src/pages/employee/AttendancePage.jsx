import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiClock, FiCalendar, FiTrendingUp } from 'react-icons/fi'
import { checkIn, checkOut, getMyAttendance, getTodayAttendance } from '../../services/attendanceService'

function AttendancePage() {
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    loadAttendanceData()
  }, [])

  const loadAttendanceData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [records, today] = await Promise.all([
        getMyAttendance(),
        getTodayAttendance().catch(() => null)
      ])
      setAttendanceRecords(records.map(record => ({
        ...record,
        date: record.date,
        checkIn: record.checkIn || '-',
        checkOut: record.checkOut || '-',
        workHours: record.workHours || '-'
      })))
      setTodayAttendance(today)
    } catch (err) {
      console.error('Attendance load error:', err)
      setError(`Failed to load attendance data: ${err.response?.data?.message || err.message || 'Please check if backend is running'}`)
      // Set empty arrays so UI still renders
      setAttendanceRecords([])
      setTodayAttendance(null)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    try {
      setActionLoading(true)
      setError(null)
      setSuccess(null)
      await checkIn()
      setSuccess('Checked in successfully!')
      await loadAttendanceData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data || 'Failed to check in')
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleCheckOut = async () => {
    try {
      setActionLoading(true)
      setError(null)
      setSuccess(null)
      await checkOut()
      setSuccess('Checked out successfully!')
      await loadAttendanceData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data || 'Failed to check out')
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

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
    { key: 'workHours', label: 'Work Hours', sortable: false },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Attendance Module</h1></div>
      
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

      <div className="dash-card" style={{ display: 'flex', gap: '0.75rem' }}>
        <button 
          className="dash-btn dash-btn-primary"
          onClick={handleCheckIn}
          disabled={actionLoading || todayAttendance}
        >
          {todayAttendance ? 'Already Checked In' : 'Daily Check-In'}
        </button>
        <button 
          className="dash-btn dash-btn-secondary"
          onClick={handleCheckOut}
          disabled={actionLoading || !todayAttendance || todayAttendance?.checkOut}
        >
          {todayAttendance?.checkOut ? 'Already Checked Out' : 'Daily Check-Out'}
        </button>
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
