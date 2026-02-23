import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getMyPayrolls } from '../../services/payrollService'
import { getMyAttendance } from '../../services/attendanceService'
import { getMyLeaves } from '../../services/leaveService'

const DEFAULT_MONTHLY_SALARY = 3000
const STANDARD_WORKING_DAYS = 22
const DEFAULT_TAX_RATE = 0.1

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const toDate = (value) => {
  if (!value) return null
  const dt = new Date(value)
  return Number.isNaN(dt.getTime()) ? null : dt
}

const monthKeyFromDate = (value) => {
  const dt = toDate(value)
  if (!dt) return null
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
}

const monthLabelFromKey = (key) => {
  if (!key) return '-'
  const [year, month] = String(key).split('-')
  const monthIndex = Number(month) - 1
  if (!Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) return key
  return `${new Date(Number(year), monthIndex, 1).toLocaleString(undefined, { month: 'long' })} ${year}`
}

const normalizePayrollMonth = (month) => {
  if (!month) return null
  const directDate = toDate(month)
  if (directDate) return monthKeyFromDate(directDate)

  const numericMatch = String(month).match(/^(\d{4})[-/](\d{1,2})$/)
  if (numericMatch) {
    const year = numericMatch[1]
    const mon = String(numericMatch[2]).padStart(2, '0')
    return `${year}-${mon}`
  }

  const namedDate = toDate(`1 ${month}`)
  return namedDate ? monthKeyFromDate(namedDate) : null
}

const approvedLeaveDaysByMonth = (leaves) => {
  const result = {}
  ;(leaves || []).forEach((leave) => {
    if (String(leave?.status || '').toLowerCase() !== 'approved') return
    const from = toDate(leave?.fromDate)
    const to = toDate(leave?.toDate)
    if (!from || !to || to < from) return

    const leaveType = String(leave?.type || '').toLowerCase()
    const isHalfDay = leaveType.includes('half')

    const cursor = new Date(from)
    while (cursor <= to) {
      const key = monthKeyFromDate(cursor)
      if (key) {
        result[key] = (result[key] || 0) + (isHalfDay ? 0.5 : 1)
      }
      cursor.setDate(cursor.getDate() + 1)
    }
  })
  return result
}

const attendanceStatsByMonth = (records) => {
  const result = {}
  ;(records || []).forEach((record) => {
    const key = monthKeyFromDate(record?.date)
    if (!key) return

    if (!result[key]) {
      result[key] = { presentDays: 0, overtimeHours: 0 }
    }

    const status = String(record?.status || '').toLowerCase()
    if (status === 'present' || status === 'late') {
      result[key].presentDays += 1
    }

    const workHours = String(record?.workHours || '')
    const hourMatch = workHours.match(/(\d+(?:\.\d+)?)/)
    const hours = hourMatch ? Number(hourMatch[1]) : 0
    if (hours > 8) {
      result[key].overtimeHours += (hours - 8)
    }
  })
  return result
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
      const [payrollData, attendanceData, leaveData] = await Promise.all([
        getMyPayrolls(),
        getMyAttendance().catch(() => []),
        getMyLeaves().catch(() => [])
      ])

      const attendanceByMonth = attendanceStatsByMonth(attendanceData)
      const leaveByMonth = approvedLeaveDaysByMonth(leaveData)

      const payrollRows = (payrollData || []).map((payroll) => {
        const monthKey = normalizePayrollMonth(payroll?.month)
        const attendance = monthKey ? attendanceByMonth[monthKey] : null
        const approvedLeaveDays = monthKey ? (leaveByMonth[monthKey] || 0) : 0

        const baseGross = toNumber(payroll?.grossSalary, DEFAULT_MONTHLY_SALARY)
        const presentDays = toNumber(attendance?.presentDays, 0)
        const payableDays = Math.min(STANDARD_WORKING_DAYS, presentDays + approvedLeaveDays)
        const absentDays = Math.max(0, STANDARD_WORKING_DAYS - payableDays)

        const perDaySalary = baseGross / STANDARD_WORKING_DAYS
        const leaveDeduction = absentDays * perDaySalary
        const overtimeHours = toNumber(attendance?.overtimeHours, 0)
        const overtimeRate = perDaySalary / 8
        const overtimePay = overtimeHours * overtimeRate

        const grossSalary = toNumber(payroll?.grossSalary, baseGross)
        const bonuses = toNumber(payroll?.bonuses, 0) + toNumber(payroll?.incentives, 0)
        const taxDeductions = payroll?.taxDeductions != null
          ? toNumber(payroll.taxDeductions, 0)
          : Math.max(0, (grossSalary - leaveDeduction + overtimePay + bonuses) * DEFAULT_TAX_RATE)

        const computedNet = Math.max(0, grossSalary - leaveDeduction - taxDeductions + overtimePay + bonuses)
        const netSalary = payroll?.netSalary != null ? toNumber(payroll.netSalary, computedNet) : computedNet

        return {
          ...payroll,
          month: payroll?.month || monthLabelFromKey(monthKey),
          gross: grossSalary,
          net: netSalary,
          bonuses,
          taxDeductions,
          leaveDeduction,
          attendanceDays: presentDays,
          approvedLeaveDays,
          overtimeHours,
          status: payroll?.status || 'Calculated'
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
      return { monthlyNet: 0, bonuses: 0, taxDeductions: 0, leaveDeduction: 0 }
    }
    const latest = payslips[0]
    return {
      monthlyNet: latest.netSalary || 0,
      bonuses: latest.bonuses || 0,
      taxDeductions: latest.taxDeductions || 0,
      leaveDeduction: latest.leaveDeduction || 0
    }
  }

  const summary = calculateSummary()

  const columns = [
    { key: 'month', label: 'Month', sortable: true },
    { key: 'gross', label: 'Gross', sortable: true, render: (value) => `$${value?.toFixed(2) || '0.00'}` },
    { key: 'leaveDeduction', label: 'Leave Deduction', sortable: true, render: (value) => `-$${toNumber(value).toFixed(2)}` },
    { key: 'taxDeductions', label: 'Tax', sortable: true, render: (value) => `-$${toNumber(value).toFixed(2)}` },
    { key: 'net', label: 'Net', sortable: true, render: (value) => `$${value?.toFixed(2) || '0.00'}` },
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
          <p className="dash-summary-value">${summary.monthlyNet.toFixed(2)}</p>
          <span className="dash-summary-label">Net Monthly</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Bonus & Incentives</h4>
          <p className="dash-summary-value">${summary.bonuses.toFixed(2)}</p>
          <span className="dash-summary-label">Current cycle</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Tax Deductions</h4>
          <p className="dash-summary-value">${summary.taxDeductions.toFixed(2)}</p>
          <span className="dash-summary-label">Auto-calculated</span>
        </div>
        <div className="dash-summary-card">
          <h4 className="dash-summary-title">Leave Deduction</h4>
          <p className="dash-summary-value">${summary.leaveDeduction.toFixed(2)}</p>
          <span className="dash-summary-label">Attendance + leave based</span>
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
