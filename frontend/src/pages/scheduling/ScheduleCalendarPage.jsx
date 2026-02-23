import { useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import CalendarView from '../../components/dashboard/CalendarView'
import ChartCard from '../../components/dashboard/ChartCard'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function ScheduleCalendarPage() {
  const { schedules } = useApp()

  const dailyLoad = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const counts = new Map(days.map((day) => [day, 0]))

    schedules.forEach((item) => {
      if (!item.date) return
      const day = new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })
      if (counts.has(day)) {
        counts.set(day, counts.get(day) + 1)
      }
    })

    return days.map((day) => ({ day, scheduled: counts.get(day) }))
  }, [schedules])

  const shifts = schedules.map((item) => ({
    id: item.id,
    date: item.date,
    employeeName: item.employee,
    department: item.department,
    status: 'Assigned'
  }))

  return (
    <DashboardLayout selectedPlan="scheduling">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Schedule Calendar</h1>
          <p className="dash-page-subtitle">Plan coverage and review assigned shifts</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <CalendarView shifts={shifts} />
        </div>
        <ChartCard title="Daily Staffing Load" subtitle="Scheduled headcount by day" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dailyLoad}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="scheduled" fill="#7c3aed" name="Scheduled" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </DashboardLayout>
  )
}

export default ScheduleCalendarPage

