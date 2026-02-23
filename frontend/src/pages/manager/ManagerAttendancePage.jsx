import { useEffect, useState } from 'react'
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getManagerAttendance } from '../../services/managerService'

function ManagerAttendancePage() {
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAttendance()
  }, [])

  const loadAttendance = async () => {
    try {
      setLoading(true)
      const data = await getManagerAttendance()
      const normalized = Array.isArray(data)
        ? data.map((item) => ({
            ...item,
            employeeId: item.userId || item.employeeId || '-',
            checkInTime: item.checkIn || item.checkInTime || '-',
            checkOutTime: item.checkOut || item.checkOutTime || '-',
            hoursWorked: item.workHours || item.hoursWorked || '-'
          }))
        : []
      setAttendance(normalized)
    } catch (err) {
      console.error('Failed to load attendance:', err)
      setAttendance([])
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'employeeId', label: 'Employee ID', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'checkInTime', label: 'Check In', sortable: true },
    { key: 'checkOutTime', label: 'Check Out', sortable: true },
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
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Attendance Management</h1>
          <p className="dash-page-subtitle">Team attendance calendar, daily status, late/absentee report, overtime tracking, and shift monitoring</p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Team attendance records</h3></div>
        <DataTable columns={columns} data={attendance} searchable pageSize={10} />
      </div>
    </DashboardLayout>
  )
}

export default ManagerAttendancePage
