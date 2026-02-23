import { useEffect, useState, useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import { FiDollarSign, FiTrendingUp } from 'react-icons/fi'
import { getManagerPayroll } from '../../services/managerService'
import { getMyPayrolls } from '../../services/payrollService'

function ManagerPayrollPage() {
  const [teamPayroll, setTeamPayroll] = useState([])
  const [myPayroll, setMyPayroll] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPayroll()
  }, [])

  const loadPayroll = async () => {
    try {
      setLoading(true)
      const [teamData, myData] = await Promise.all([
        getManagerPayroll(),
        getMyPayrolls().catch(() => [])
      ])
      setTeamPayroll(Array.isArray(teamData) ? teamData : [])
      setMyPayroll(Array.isArray(myData) ? myData : [])
    } catch (err) {
      console.error('Failed to load payroll:', err)
      setTeamPayroll([])
      setMyPayroll([])
    } finally {
      setLoading(false)
    }
  }

  const teamTotals = useMemo(() => {
    return teamPayroll.reduce(
      (acc, item) => ({
        gross: acc.gross + (Number(item.grossSalary) || 0),
        bonus: acc.bonus + (Number(item.bonus ?? item.bonuses ?? 0) || 0),
        net: acc.net + (Number(item.netSalary) || 0)
      }),
      { gross: 0, bonus: 0, net: 0 }
    )
  }, [teamPayroll])

  const myLatestPayroll = useMemo(() => myPayroll[0] || null, [myPayroll])

  const bonusRecommendations = useMemo(() => {
    const sorted = [...teamPayroll]
      .map((item) => ({
        userId: item.userId || '-',
        employeeName: item.employeeName || 'Unknown',
        month: item.month || '-',
        bonus: Number(item.bonus ?? item.bonuses ?? 0) || 0
      }))
      .filter((row) => row.bonus > 0)
      .sort((a, b) => b.bonus - a.bonus)
      .slice(0, 5)

    return sorted
  }, [teamPayroll])

  const teamColumns = [
    { key: 'userId', label: 'Employee ID', sortable: true },
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'month', label: 'Month', sortable: true },
    { key: 'grossSalary', label: 'Gross', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` },
    { key: 'bonuses', label: 'Bonus', sortable: true, render: (_, row) => `$${(Number(row.bonus ?? row.bonuses ?? 0) || 0).toFixed(2)}` },
    { key: 'netSalary', label: 'Net', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` }
  ]

  const myColumns = [
    { key: 'month', label: 'Month', sortable: true },
    { key: 'grossSalary', label: 'Gross', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` },
    { key: 'taxDeductions', label: 'Tax', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` },
    { key: 'bonuses', label: 'Bonus', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` },
    { key: 'netSalary', label: 'Net', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` },
    { key: 'status', label: 'Status', sortable: true }
  ]

  const recommendationColumns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'month', label: 'Month', sortable: true },
    { key: 'bonus', label: 'Recommended Bonus', sortable: true, render: (value) => `$${(Number(value) || 0).toFixed(2)}` }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Payroll Overview</h1>
        </div>
        <div className="dash-card">
          <p>Loading payroll data...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Payroll Overview</h1>
          <p className="dash-page-subtitle">Team salary summary, payroll insights, bonus recommendations, and your personal payroll</p>
        </div>
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Team Gross Salary" value={`$${teamTotals.gross.toFixed(2)}`} icon={FiDollarSign} color="primary" />
        <DashboardStatCard title="Bonus Recommendations" value={`$${teamTotals.bonus.toFixed(2)}`} icon={FiTrendingUp} color="green" />
        <DashboardStatCard title="Team Net Payroll" value={`$${teamTotals.net.toFixed(2)}`} icon={FiDollarSign} color="blue" />
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="My Gross Salary" value={`$${(Number(myLatestPayroll?.grossSalary) || 0).toFixed(2)}`} icon={FiDollarSign} color="purple" />
        <DashboardStatCard title="My Tax Deductions" value={`$${(Number(myLatestPayroll?.taxDeductions) || 0).toFixed(2)}`} icon={FiTrendingUp} color="orange" />
        <DashboardStatCard title="My Net Salary" value={`$${(Number(myLatestPayroll?.netSalary) || 0).toFixed(2)}`} icon={FiDollarSign} color="green" />
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">My payroll history</h3></div>
        <DataTable columns={myColumns} data={myPayroll} searchable={false} pageSize={6} />
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Team payroll</h3></div>
        <DataTable columns={teamColumns} data={teamPayroll} searchable pageSize={10} />
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Top bonus recommendations</h3></div>
        <DataTable columns={recommendationColumns} data={bonusRecommendations} searchable={false} pageSize={5} />
      </div>

      <div className="dash-card">
        <p>Manager cannot modify payroll data unless payroll permission is enabled.</p>
      </div>
    </DashboardLayout>
  )
}

export default ManagerPayrollPage
