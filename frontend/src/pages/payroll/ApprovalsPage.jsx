import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { getPayrollReport } from '../../services/adminService'
import { useApp } from '../../hooks/useApp'
import { formatINR } from '../../utils/currency'

function ApprovalsPage() {
  const { employees } = useApp()
  const [rows, setRows] = useState([])

  const employeeNameById = useMemo(() => {
    const map = {}
    ;(employees || []).forEach((employee) => {
      if (employee?.id != null) map[String(employee.id)] = employee.name
      if (employee?.employeeId != null) map[String(employee.employeeId)] = employee.name
    })
    return map
  }, [employees])

  useEffect(() => {
    const loadRows = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const payroll = await getPayrollReport(companyId)
        const normalized = (payroll || []).map((item) => ({
          id: item.id,
          employeeName: item.employeeId || 'Unknown Employee',
          period: item.month || '-',
          grossPay: item.grossSalary || 0,
          netPay: item.netSalary || 0,
          status: item.netSalary != null ? 'Processed' : 'Pending'
        }))
        setRows(normalized)
      } catch {
        setRows([])
      }
    }

    loadRows()
  }, [])

  const queue = useMemo(() => {
    const normalized = rows.map((row) => ({
      ...row,
      employeeName: employeeNameById[String(row.employeeName)] || row.employeeName || 'Unknown Employee'
    }))
    return normalized.filter((row) => String(row.status).toLowerCase() === 'pending')
  }, [employeeNameById, rows])

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'period', label: 'Pay Period', sortable: true },
    {
      key: 'grossPay',
      label: 'Gross Pay',
      sortable: true,
      render: (value) => formatINR(value)
    },
    {
      key: 'netPay',
      label: 'Net Pay',
      sortable: true,
      render: (value) => formatINR(value)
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
          <h1 className="dash-page-title">Approvals</h1>
          <p className="dash-page-subtitle">Approve pending payroll items before processing</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Approval Queue</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={queue} searchable pageSize={6} />
      </div>
    </DashboardLayout>
  )
}

export default ApprovalsPage

