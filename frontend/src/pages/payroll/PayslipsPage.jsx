import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { getAdminEmployees, getPayrollReport } from '../../services/adminService'

function PayslipsPage() {
  const [payslipRows, setPayslipRows] = useState([])

  useEffect(() => {
    const loadRows = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const [employeesResponse, payrollResponse] = await Promise.all([
          getAdminEmployees(companyId),
          getPayrollReport(companyId)
        ])

        const payrollMap = (payrollResponse || []).reduce((acc, item) => {
          if (item.employeeId) {
            acc[item.employeeId] = item
          }
          return acc
        }, {})

        const normalized = (employeesResponse || []).map((employee) => {
          const payroll = payrollMap[employee.employeeId]
          return {
            id: payroll?.id || employee.id,
            employeeName: employee.name || '',
            period: payroll?.month || '-',
            grossPay: payroll?.grossSalary || 0,
            netPay: payroll?.netSalary || 0,
            status: payroll?.netSalary != null ? 'Processed' : 'Pending'
          }
        })

        setPayslipRows(normalized)
      } catch {
        setPayslipRows([])
      }
    }

    loadRows()
  }, [])

  const processedCount = useMemo(
    () => payslipRows.filter((row) => row.status === 'Processed').length,
    [payslipRows]
  )

  const pendingCount = useMemo(
    () => payslipRows.filter((row) => row.status === 'Pending').length,
    [payslipRows]
  )

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'period', label: 'Pay Period', sortable: true },
    {
      key: 'grossPay',
      label: 'Gross Pay',
      sortable: true,
      render: (value) => `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    {
      key: 'netPay',
      label: 'Net Pay',
      sortable: true,
      render: (value) => `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    {
      key: 'status',
      label: 'Payment Status',
      sortable: true,
      render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
    },
    {
      key: 'action',
      label: 'Payslip',
      sortable: false,
      render: () => (
        <button type="button" className="dash-btn dash-btn-secondary dash-btn-sm">
          Generate
        </button>
      )
    }
  ]

  return (
    <DashboardLayout selectedPlan="payroll">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Payslips</h1>
          <p className="dash-page-subtitle">Generate and preview employee payslips for each payroll cycle</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-3">
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Employees in payroll</h4>
          <p className="dash-summary-value">{payslipRows.length}</p>
          <span className="dash-summary-label">Sourced from HR employee records</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Payslips Generated</h4>
          <p className="dash-summary-value">{processedCount}</p>
          <span className="dash-summary-label">Current period</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Pending</h4>
          <p className="dash-summary-value">{pendingCount}</p>
          <span className="dash-summary-label">Awaiting approval</span>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Payslip Queue</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={payslipRows} searchable pageSize={8} />
      </div>
    </DashboardLayout>
  )
}

export default PayslipsPage
