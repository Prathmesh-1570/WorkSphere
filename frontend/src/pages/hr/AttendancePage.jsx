import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { getAttendanceReport } from '../../services/adminService'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function AttendancePage() {
  const [attendanceData, setAttendanceData] = useState([])

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const rows = await getAttendanceReport(companyId)
        const grouped = (rows || []).reduce((acc, item) => {
          const key = item.date || '-'
          if (!acc[key]) {
            acc[key] = { date: key, present: 0, absent: 0, leave: 0 }
          }
          acc[key].present += 1
          return acc
        }, {})

        const normalized = Object.values(grouped)
          .sort((a, b) => String(a.date).localeCompare(String(b.date)))
          .slice(-7)
        setAttendanceData(normalized)
      } catch {
        setAttendanceData([])
      }
    }

    loadAttendance()
  }, [])

  return (
    <DashboardLayout selectedPlan="hr">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Attendance</h1>
          <p className="dash-page-subtitle">Daily attendance and leave patterns</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <ChartCard title="Attendance Overview" subtitle="Last 7 days" actions={<ExportButtons />}>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={attendanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip />
            <Legend />
            <Bar dataKey="present" fill="#10b981" name="Present" stackId="a" />
            <Bar dataKey="absent" fill="#ef4444" name="Absent" stackId="a" />
            <Bar dataKey="leave" fill="#f59e0b" name="On Leave" stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </DashboardLayout>
  )
}

export default AttendancePage

