import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'

const holidays = [
  { date: '2026-03-08', name: 'International Women\'s Day' },
  { date: '2026-03-25', name: 'Spring Festival' },
  { date: '2026-04-14', name: 'Regional New Year' },
  { date: '2026-05-01', name: 'Labour Day' }
]

function HolidayCalendarPage() {
  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'name', label: 'Holiday', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Holiday Calendar</h1></div>
      <div className="dash-card">
        <h3 className="dash-card-title">Company Holiday List & Upcoming Holidays</h3>
        <DataTable columns={columns} data={holidays} searchable={false} pageSize={12} />
      </div>
    </DashboardLayout>
  )
}

export default HolidayCalendarPage
