import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getMyPayrolls } from '../../services/payrollService'
import { formatINR, taxPercentage, toNumber } from '../../utils/currency'

const STANDARD_WORKING_DAYS = 22

const formatPayrollMonth = (value) => {
  const normalized = String(value || '').trim()
  if (!/^\d{4}-\d{2}$/.test(normalized)) return value || '-'
  const [year, month] = normalized.split('-')
  const monthIndex = Number(month) - 1
  if (monthIndex < 0 || monthIndex > 11) return normalized
  return `${new Date(Number(year), monthIndex, 1).toLocaleString(undefined, { month: 'long' })} ${year}`
}

function PayrollPage() {
  const [payslips, setPayslips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPayrolls()
  }, [])

  const loadPayrolls = async () => {
    try {
      setLoading(true)
      setError(null)
      const payrollData = await getMyPayrolls()

      const payrollRows = (payrollData || []).map((payroll) => {
        const workingDays = toNumber(payroll?.workingDays, STANDARD_WORKING_DAYS)
        const attendanceDays = toNumber(payroll?.attendanceDays, 0)
        const approvedLeaveDays = toNumber(payroll?.approvedLeaveDays, 0)
        const payableDays = Math.min(workingDays, attendanceDays + approvedLeaveDays)
        const absentDays = payroll?.absentDays != null
          ? toNumber(payroll?.absentDays, 0)
          : Math.max(0, workingDays - payableDays)

        const grossSalary = toNumber(payroll?.grossSalary, 0)
        const leaveDeduction = payroll?.leaveDeduction != null
          ? toNumber(payroll?.leaveDeduction, 0)
          : (workingDays ? (grossSalary / workingDays) * absentDays : 0)
        const bonuses = toNumber(payroll?.bonuses, 0) + toNumber(payroll?.incentives, 0)
        const taxDeductions = payroll?.taxDeductions != null
          ? toNumber(payroll.taxDeductions, 0)
          : Math.max(0, (grossSalary - leaveDeduction + bonuses) * 0.1)

        const computedNet = Math.max(0, grossSalary - leaveDeduction - taxDeductions + bonuses)
        const netSalary = payroll?.netSalary != null ? toNumber(payroll.netSalary, computedNet) : computedNet

        return {
          ...payroll,
          month: formatPayrollMonth(payroll?.month),
          gross: grossSalary,
          net: netSalary,
          bonuses,
          taxDeductions,
          leaveDeduction,
          attendanceDays,
          approvedLeaveDays,
          workingDays,
          status: payroll?.status || 'Projected'
        }
      })

      setPayslips(payrollRows)
    } catch (err) {
      console.error('Payroll load error:', err)
      setError(`Failed to load payroll data: ${err.response?.data?.message || err.message || 'Please check if backend is running'}`)
      // Set empty array so UI still renders
      setPayslips([])
    } finally {
      setLoading(false)
    }
  }

  const calculateSummary = () => {
    if (payslips.length === 0) {
      return { monthlyNet: 0, bonuses: 0, taxDeductions: 0, leaveDeduction: 0, payableDays: 0, status: '-' }
    }
    const latest = payslips[0]
    const payableDays = Math.min(
      Number(latest.workingDays || 0),
      Number(latest.attendanceDays || 0) + Number(latest.approvedLeaveDays || 0)
    )

    return {
      monthlyNet: latest.netSalary || 0,
      bonuses: latest.bonuses || 0,
      taxDeductions: latest.taxDeductions || 0,
      leaveDeduction: latest.leaveDeduction || 0,
      payableDays,
      status: latest.status || '-'
    }
  }

  const summary = calculateSummary()

  const columns = [
    { key: 'month', label: 'Month', sortable: true },
    { key: 'gross', label: 'Gross', sortable: true, render: (value) => formatINR(value) },
    { key: 'leaveDeduction', label: 'Leave Deduction', sortable: true, render: (value) => formatINR(-toNumber(value)) },
    { key: 'taxRate', label: 'Tax %', sortable: true, render: (_, row) => `${taxPercentage(row.taxDeductions, row.gross).toFixed(2)}%` },
    { key: 'taxDeductions', label: 'Tax Amount', sortable: true, render: (value) => formatINR(-toNumber(value)) },
    { key: 'net', label: 'Net', sortable: true, render: (value) => formatINR(value) },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header"><h1 className="dash-page-title">Payroll Module</h1></div>
      
      {error && (
        <div className="dash-card" style={{ backgroundColor: '#fee', borderLeftColor: '#dc3545' }}>
          <p style={{ color: '#dc3545' }}>{error}</p>
        </div>
      )}
      
      <div className="dash-grid dash-grid-3">
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Salary Details</h4>
          <p className="dash-summary-value">{formatINR(summary.monthlyNet)}</p>
          <span className="dash-summary-label">Net Monthly</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Bonus & Incentives</h4>
          <p className="dash-summary-value">{formatINR(summary.bonuses)}</p>
          <span className="dash-summary-label">Current cycle</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Tax Rate</h4>
          <p className="dash-summary-value">{`${taxPercentage(summary.taxDeductions, payslips[0]?.gross || 0).toFixed(2)}%`}</p>
          <span className="dash-summary-label">Percentage based</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Leave Deduction</h4>
          <p className="dash-summary-value">{formatINR(summary.leaveDeduction)}</p>
          <span className="dash-summary-label">Attendance + leave based</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Payable Days</h4>
          <p className="dash-summary-value">{summary.payableDays}</p>
          <span className="dash-summary-label">Current payroll cycle</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Payroll Status</h4>
          <p className="dash-summary-value">{summary.status}</p>
          <span className="dash-summary-label">Month-end processing</span>
        </div>
      </div>
      
      <div className="dash-card">
        <h3 className="dash-card-title">Payslip History</h3>
        {loading ? (
          <p>Loading payroll history...</p>
        ) : (
          <>
            <DataTable columns={columns} data={payslips} searchable={false} pageSize={8} />
            <p className="dash-text-muted" style={{ marginTop: '0.75rem' }}>Salary structure is read-only for employees.</p>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default PayrollPage
