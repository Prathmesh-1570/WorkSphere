import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'

function PayrollRunsPage() {
  const runs = [
    { id: 1, period: 'Feb 1–15, 2026', employees: 32, status: 'Processed', total: 78210.45 },
    { id: 2, period: 'Jan 16–31, 2026', employees: 31, status: 'Processed', total: 76904.2 },
    { id: 3, period: 'Jan 1–15, 2026', employees: 30, status: 'Processed', total: 74888.0 },
    { id: 4, period: 'Dec 16–31, 2025', employees: 29, status: 'Approved', total: 73210.33 },
    { id: 5, period: 'Dec 1–15, 2025', employees: 29, status: 'Pending', total: 71890.12 }
  ]

  const columns = [
    { key: 'period', label: 'Pay Period', sortable: true },
    { key: 'employees', label: 'Employees', sortable: true },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (value) => `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
    }
  ]

  return (
    <DashboardLayout selectedPlan="payroll">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Payroll Runs</h1>
          <p className="dash-page-subtitle">Review processed payroll periods and exports</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Run History</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={runs} searchable pageSize={6} />
      </div>
    </DashboardLayout>
  )
}

export default PayrollRunsPage

