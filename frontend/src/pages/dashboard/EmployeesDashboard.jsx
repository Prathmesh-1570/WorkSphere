import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { FiUsers, FiPlus } from 'react-icons/fi'
import { useApp } from '../../hooks/useApp'

function EmployeesDashboard() {
  const { employees } = useApp()

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`dash-badge dash-badge-${value.toLowerCase().replace(' ', '-')}`}>
          {value}
        </span>
      )
    },
  ]

  return (
    <DashboardLayout>
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Employees</h1>
          <p className="dash-page-subtitle">Manage your workforce directory</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary">
            <FiPlus /> Add Employee
          </button>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Employee Directory</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={employees} searchable={true} pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default EmployeesDashboard
