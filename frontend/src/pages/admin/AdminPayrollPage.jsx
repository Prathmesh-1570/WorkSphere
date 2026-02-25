import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiDollarSign, FiTrendingUp } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { generatePayroll, getAdminEmployees, getAdminManagers, getPayrollReport, getPayrollSummary } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'
import { formatINR, taxPercentage, toNumber } from '../../utils/currency'

const EMPTY_FORM = {
  recipientId: '',
  month: new Date().toISOString().slice(0, 7),
  grossSalary: '',
  bonus: '',
  taxPercentage: '10',
  reimbursement: ''
}

export default function AdminPayrollPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [records, setRecords] = useState([])
  const [summary, setSummary] = useState({})
  const [staffOptions, setStaffOptions] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const staffMap = useMemo(() => {
    const map = {}
    staffOptions.forEach((option) => {
      map[option.value] = option
      if (option.email) map[option.email] = option
      if (option.recordId) map[option.recordId] = option
      if (option.legacyId) map[option.legacyId] = option
    })
    return map
  }, [staffOptions])

  const loadPayroll = async () => {
    const [summaryData, reportData, employeesData, managersData] = await Promise.all([
      getPayrollSummary(companyId),
      getPayrollReport(companyId),
      getAdminEmployees(companyId),
      getAdminManagers(companyId)
    ])

    const employeeOptions = (Array.isArray(employeesData) ? employeesData : []).map((item) => ({
      value: item.email || item.employeeId || item.id,
      label: `${item.name || 'Employee'} (Employee)`,
      role: 'EMPLOYEE',
      email: item.email || '',
      recordId: item.id || '',
      legacyId: item.employeeId || ''
    }))

    const managerOptions = (Array.isArray(managersData) ? managersData : []).map((item) => ({
      value: item.email || item.managerId || item.id,
      label: `${item.name || 'Manager'} (Manager)`,
      role: 'MANAGER',
      email: item.email || '',
      recordId: item.id || '',
      legacyId: item.managerId || ''
    }))

    const allOptions = [...employeeOptions, ...managerOptions]

    setSummary(summaryData || {})
    setRecords(Array.isArray(reportData) ? reportData : [])
    setStaffOptions(allOptions)
    setForm((prev) => ({
      ...prev,
      recipientId: prev.recipientId || allOptions[0]?.value || ''
    }))
  }

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        setLoading(true)
        await loadPayroll()
        if (!mounted) return
      } catch {
        if (!mounted) return
        setSummary({})
        setRecords([])
        setStaffOptions([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [companyId])

  const handleGeneratePayroll = async () => {
    if (!form.recipientId || !form.month) {
      setFeedback({ type: 'error', message: 'Recipient and payroll month are required.' })
      return
    }

    const grossSalary = toNumber(form.grossSalary)
    const bonus = toNumber(form.bonus)
    const taxPercentValue = toNumber(form.taxPercentage)
    const reimbursement = toNumber(form.reimbursement)
    const estimatedTax = grossSalary * Math.max(0, taxPercentValue) / 100
    const netSalary = grossSalary + bonus + reimbursement - estimatedTax

    try {
      setSaving(true)
      setFeedback({ type: '', message: '' })
      await generatePayroll(companyId, {
        employeeId: form.recipientId,
        month: form.month,
        grossSalary,
        bonus,
        tax: taxPercentValue,
        reimbursement,
        netSalary
      })

      await loadPayroll()
      setFeedback({ type: 'success', message: 'Payroll generated successfully.' })
      setForm((prev) => ({
        ...EMPTY_FORM,
        month: prev.month,
        recipientId: prev.recipientId
      }))
    } catch {
      setFeedback({ type: 'error', message: 'Failed to generate payroll record.' })
    } finally {
      setSaving(false)
    }
  }

  const normalizedRecords = useMemo(() => {
    return records.map((item) => {
      const matched = staffMap[item.employeeId]
      const grossSalary = Number(item.grossSalary || 0)
      const bonus = Number(item.bonus || 0)
      const tax = Number(item.tax || 0)
      const reimbursement = Number(item.reimbursement || 0)
      const netSalary = item.netSalary != null
        ? Number(item.netSalary)
        : grossSalary + bonus + reimbursement - tax

      return {
        ...item,
        recipientName: matched?.label?.replace(/ \((Employee|Manager)\)$/, '') || item.employeeId || '-',
        role: matched?.role || 'UNKNOWN',
        status: netSalary > 0 ? 'Processed' : 'Pending',
        grossSalary,
        bonus,
        tax,
        taxPercentage: taxPercentage(tax, grossSalary),
        reimbursement,
        netSalary
      }
    })
  }, [records, staffMap])

  const safeSummary = useMemo(() => {
    const grossSalary = Number(summary.totalGrossSalary ?? summary.grossSalary ?? 0)
    const totalBonus = Number(summary.totalBonus ?? summary.bonus ?? 0)
    const totalDeductions = Number(summary.totalDeductions ?? summary.tax ?? 0)
    const totalNetPayroll = Number(summary.totalNetPayroll ?? summary.netSalary ?? 0)
    const processedCount = Number(summary.processedCount ?? normalizedRecords.filter((row) => row.status === 'Processed').length)
    const pendingCount = Number(summary.pendingCount ?? normalizedRecords.filter((row) => row.status === 'Pending').length)
    return { grossSalary, totalBonus, totalDeductions, totalNetPayroll, processedCount, pendingCount }
  }, [summary, normalizedRecords])

  const columns = [
    { key: 'recipientName', label: 'Name', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'month', label: 'Month', sortable: true },
    { key: 'grossSalary', label: 'Gross Salary', sortable: true, render: (val) => formatINR(val) },
    { key: 'bonus', label: 'Bonus', sortable: true, render: (val) => formatINR(val) },
    { key: 'taxPercentage', label: 'Tax %', sortable: true, render: (val) => `${Number(val || 0).toFixed(2)}%` },
    { key: 'tax', label: 'Tax Amount', sortable: true, render: (val) => formatINR(val) },
    { key: 'reimbursement', label: 'Reimbursement', sortable: true, render: (val) => formatINR(val) },
    { key: 'netSalary', label: 'Net Payroll', sortable: true, render: (val) => formatINR(val) },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Payroll Management</h1>
        <p className="dash-page-subtitle">Run payroll for managers and employees with full admin access</p>
      </div>

      {feedback.message ? <div className="dash-card">{feedback.message}</div> : null}

      <div className="dash-card" style={{ marginBottom: '1rem' }}>
        <div className="dash-card-header"><h3 className="dash-card-title">Run Payroll</h3></div>
        <div className="form-grid two-columns">
          <div className="form-field">
            <label htmlFor="payroll-recipient">Recipient</label>
            <select
              id="payroll-recipient"
              value={form.recipientId}
              onChange={(e) => setForm((prev) => ({ ...prev, recipientId: e.target.value }))}
            >
              <option value="">Select manager or employee</option>
              {staffOptions.map((option) => (
                <option key={`${option.role}-${option.value}-${option.recordId}`} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="payroll-month">Month</label>
            <input
              id="payroll-month"
              type="month"
              value={form.month}
              onChange={(e) => setForm((prev) => ({ ...prev, month: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="payroll-gross">Gross Salary</label>
            <input
              id="payroll-gross"
              type="number"
              min="0"
              value={form.grossSalary}
              onChange={(e) => setForm((prev) => ({ ...prev, grossSalary: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="payroll-bonus">Bonus</label>
            <input
              id="payroll-bonus"
              type="number"
              min="0"
              value={form.bonus}
              onChange={(e) => setForm((prev) => ({ ...prev, bonus: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="payroll-tax">Tax Percentage</label>
            <input
              id="payroll-tax"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={form.taxPercentage}
              onChange={(e) => setForm((prev) => ({ ...prev, taxPercentage: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="payroll-reimbursement">Reimbursement</label>
            <input
              id="payroll-reimbursement"
              type="number"
              min="0"
              value={form.reimbursement}
              onChange={(e) => setForm((prev) => ({ ...prev, reimbursement: e.target.value }))}
            />
          </div>
          <div className="inline-actions form-full-width" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleGeneratePayroll} disabled={saving || loading}>
              {saving ? 'Generating...' : 'Generate Payroll'}
            </button>
          </div>
        </div>
      </div>

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Total Gross Salary" value={formatINR(safeSummary.grossSalary)} icon={FiDollarSign} color="green" />
        <DashboardStatCard title="Total Bonuses" value={formatINR(safeSummary.totalBonus)} icon={FiDollarSign} color="blue" />
        <DashboardStatCard title="Total Deductions" value={formatINR(safeSummary.totalDeductions)} icon={FiDollarSign} color="red" />
        <DashboardStatCard title="Net Payroll" value={formatINR(safeSummary.totalNetPayroll)} icon={FiTrendingUp} color="purple" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title">Payroll History</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={normalizedRecords.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatINR(value)} />
              <Legend />
              <Bar dataKey="grossSalary" fill="#3498db" name="Gross Salary" />
              <Bar dataKey="bonus" fill="#2ecc71" name="Bonuses" />
              <Bar dataKey="tax" fill="#e74c3c" name="Tax" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Processing Status</h3>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{safeSummary.processedCount} Processed</p>
              <div style={{ height: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((safeSummary.processedCount || 0) / ((safeSummary.processedCount || 0) + (safeSummary.pendingCount || 0) || 1)) * 100}%`, backgroundColor: '#2ecc71' }} />
              </div>
            </div>
            <div>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{safeSummary.pendingCount} Pending</p>
              <div style={{ height: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((safeSummary.pendingCount || 0) / ((safeSummary.processedCount || 0) + (safeSummary.pendingCount || 0) || 1)) * 100}%`, backgroundColor: '#f39c12' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Payroll Records</h3>
        {loading ? <p>Loading payroll records...</p> : <DataTable columns={columns} data={normalizedRecords} searchable pageSize={10} />}
      </div>
    </DashboardLayout>
  )
}
