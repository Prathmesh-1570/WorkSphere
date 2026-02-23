import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiDollarSign, FiTrendingUp } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getPayrollReport, getPayrollSummary } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminPayrollPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [records, setRecords] = useState([])
  const [summary, setSummary] = useState({})

  useEffect(() => {
    let mounted = true
    const loadPayroll = async () => {
      try {
        const [summaryData, reportData] = await Promise.all([
          getPayrollSummary(companyId),
          getPayrollReport(companyId)
        ])
        if (!mounted) return
        setSummary(summaryData || {})
        setRecords(Array.isArray(reportData) ? reportData : [])
      } catch {
        if (!mounted) return
        setSummary({})
        setRecords([])
      }
    }
    loadPayroll()
    return () => { mounted = false }
  }, [companyId])

  const columns = [
    { key: 'month', label: 'Month', sortable: true },
    { key: 'employeeCount', label: 'Employees', sortable: true },
    { key: 'grossSalary', label: 'Gross Salary', sortable: true, render: (val) => `$${val?.toLocaleString() || 0}` },
    { key: 'bonuses', label: 'Bonuses', sortable: true, render: (val) => `$${val?.toLocaleString() || 0}` },
    { key: 'deductions', label: 'Deductions', sortable: true, render: (val) => `$${val?.toLocaleString() || 0}` },
    { key: 'netPayroll', label: 'Net Payroll', sortable: true, render: (val) => `$${val?.toLocaleString() || 0}` },
    { key: 'status', label: 'Status', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Payroll Management</h1>
        <p className="dash-page-subtitle">Manage payroll, bonuses, and deductions</p>
      </div>

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Total Gross Salary" value={`$${summary.totalGrossSalary?.toLocaleString() || 0}`} icon={FiDollarSign} color="green" />
        <DashboardStatCard title="Total Bonuses" value={`$${summary.totalBonus?.toLocaleString() || 0}`} icon={FiDollarSign} color="blue" />
        <DashboardStatCard title="Total Deductions" value={`$${summary.totalDeductions?.toLocaleString() || 0}`} icon={FiDollarSign} color="red" />
        <DashboardStatCard title="Net Payroll" value={`$${summary.totalNetPayroll?.toLocaleString() || 0}`} icon={FiTrendingUp} color="purple" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title">Payroll History</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={records.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="grossSalary" fill="#3498db" name="Gross Salary" />
              <Bar dataKey="bonuses" fill="#2ecc71" name="Bonuses" />
              <Bar dataKey="deductions" fill="#e74c3c" name="Deductions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Processing Status</h3>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{summary.processedCount || 0} Processed</p>
              <div style={{ height: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((summary.processedCount || 0) / ((summary.processedCount || 0) + (summary.pendingCount || 0))) * 100}%`, backgroundColor: '#2ecc71' }} />
              </div>
            </div>
            <div>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{summary.pendingCount || 0} Pending</p>
              <div style={{ height: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((summary.pendingCount || 0) / ((summary.processedCount || 0) + (summary.pendingCount || 0))) * 100}%`, backgroundColor: '#f39c12' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Payroll Records</h3>
        <DataTable columns={columns} data={records} />
      </div>
    </DashboardLayout>
  )
}
