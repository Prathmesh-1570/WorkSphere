import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'

function ShiftsPage() {
  const { schedules } = useApp()

  const shiftWindow = {
    Morning: { startTime: '09:00', endTime: '17:00' },
    Evening: { startTime: '13:00', endTime: '21:00' },
    Night: { startTime: '21:00', endTime: '05:00' }
  }

  const shifts = schedules.map((item) => ({
    id: item.id,
    employeeName: item.employee,
    date: item.date,
    startTime: shiftWindow[item.shift]?.startTime || '09:00',
    endTime: shiftWindow[item.shift]?.endTime || '17:00',
    department: item.department,
    status: 'Assigned'
  }))

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'startTime', label: 'Start', sortable: false },
    { key: 'endTime', label: 'End', sortable: false },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
    }
  ]

  return (
    <DashboardLayout selectedPlan="scheduling">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Shifts</h1>
          <p className="dash-page-subtitle">Assignments, conflicts, and coverage status</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Shift Assignments</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={shifts} searchable pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default ShiftsPage

