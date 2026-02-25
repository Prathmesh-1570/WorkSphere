import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import ChartCard from '../../components/dashboard/ChartCard'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { FiDollarSign, FiCheckCircle, FiClock, FiTrendingUp, FiPlus } from 'react-icons/fi'
import { getPayrollReport, getPayrollSummary } from '../../services/adminService'
import { useApp } from '../../hooks/useApp'
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatINR, taxPercentage } from '../../utils/currency'

const COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#10b981']

function PayrollDashboard() {
	const { employees } = useApp()
	const [payrollData, setPayrollData] = useState([])
	const [payrollSummary, setPayrollSummary] = useState({ totalPayroll: 0, pendingApprovals: 0, processedPayments: 0, avgSalary: 0 })

	const employeeNameById = useMemo(() => {
		const map = {}
		employees.forEach((employee) => {
			if (employee?.id != null) map[String(employee.id)] = employee.name
			if (employee?.employeeId != null) map[String(employee.employeeId)] = employee.name
		})
		return map
	}, [employees])

	useEffect(() => {
		const loadPayroll = async () => {
			try {
				const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
				const authParsed = authRaw ? JSON.parse(authRaw) : null
				const companyId = authParsed?.user?.companyId || 'default-company'

				const [reportRows, summary] = await Promise.all([
					getPayrollReport(companyId),
					getPayrollSummary(companyId)
				])

				const normalizedRows = (reportRows || []).map((item) => ({
					id: item.id,
					employeeName: employeeNameById[String(item.employeeId)] || item.employeeId || 'Unknown Employee',
					period: item.month || '-',
					grossPay: Number(item.grossSalary || 0),
					deductions: Number(item.tax || 0),
					taxRate: taxPercentage(item.tax || 0, item.grossSalary || 0),
					netPay: Number(item.netSalary || 0),
					status: item.netSalary != null ? 'Processed' : 'Pending'
				}))
				setPayrollData(normalizedRows)

				const pendingApprovals = normalizedRows.filter((row) => String(row.status).toLowerCase() === 'pending').length
				const processedPayments = normalizedRows.filter((row) => String(row.status).toLowerCase() === 'processed').length
				const totalPayroll = Number(summary?.grossSalary || 0)
				const avgSalary = normalizedRows.length ? totalPayroll / normalizedRows.length : 0

				setPayrollSummary({
					totalPayroll,
					pendingApprovals,
					processedPayments,
					avgSalary
				})
			} catch {
				setPayrollData([])
				setPayrollSummary({ totalPayroll: 0, pendingApprovals: 0, processedPayments: 0, avgSalary: 0 })
			}
		}

		loadPayroll()
	}, [employeeNameById])

	const monthlyPayroll = [
		{ month: 'Aug', total: 148.5 },
		{ month: 'Sep', total: 152.3 },
		{ month: 'Oct', total: 149.8 },
		{ month: 'Nov', total: 153.2 },
		{ month: 'Dec', total: 155.9 },
		{ month: 'Jan', total: 154.1 },
		{ month: 'Feb', total: 156.8 }
	]

	const departmentCosts = useMemo(() => {
		const counts = employees.reduce((acc, employee) => {
			const key = employee.department || 'Unassigned'
			acc[key] = (acc[key] || 0) + 1
			return acc
		}, {})
		const total = Object.values(counts).reduce((sum, value) => sum + value, 0) || 1
		return Object.entries(counts).map(([name, value]) => ({
			name,
			value: Math.round((value / total) * 100)
		}))
	}, [employees])

	const payrollColumns = [
		{ key: 'employeeName', label: 'Employee', sortable: true },
		{ key: 'period', label: 'Pay Period', sortable: true },
		{ key: 'grossPay', label: 'Gross Pay', sortable: true, render: (value) => formatINR(value) },
		{ key: 'taxRate', label: 'Tax %', sortable: true, render: (value) => `${Number(value || 0).toFixed(2)}%` },
		{ key: 'deductions', label: 'Tax Amount', sortable: true, render: (value) => formatINR(value) },
		{ key: 'netPay', label: 'Net Pay', sortable: true, render: (value) => formatINR(value) },
		{ key: 'status', label: 'Status', sortable: true }
	]

	return (
		<DashboardLayout selectedPlan="payroll">
			<div className="dash-page-header">
				<div>
					<h1 className="dash-page-title">Payroll Dashboard</h1>
					<p className="dash-page-subtitle">Payroll governance, approvals, and payout trends</p>
				</div>
				<div className="dash-page-actions">
					<button className="dash-btn dash-btn-secondary">
						<FiCheckCircle /> Approve All
					</button>
					<button className="dash-btn dash-btn-primary">
						<FiPlus /> Run Payroll
					</button>
				</div>
			</div>

			<div className="dash-grid dash-grid-4">
				<DashboardStatCard title="Total Payroll Cost" value={formatINR(payrollSummary.totalPayroll)} change={2.4} icon={FiDollarSign} color="primary" />
				<DashboardStatCard title="Pending Approvals" value={payrollSummary.pendingApprovals} change={-12.5} icon={FiClock} color="orange" />
				<DashboardStatCard title="Processed Payments" value={payrollSummary.processedPayments} change={8.3} icon={FiCheckCircle} color="green" />
				<DashboardStatCard title="Average Salary" value={formatINR(payrollSummary.avgSalary)} change={3.1} icon={FiTrendingUp} color="blue" />
			</div>

			<div className="dash-grid dash-grid-2">
				<ChartCard title="Monthly Payroll Trend" subtitle="Total payroll cost ($1000s)" actions={<ExportButtons />}>
					<ResponsiveContainer width="100%" height={300}>
						<LineChart data={monthlyPayroll}>
							<CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
							<XAxis dataKey="month" stroke="#64748b" />
							<YAxis stroke="#64748b" />
							<Tooltip />
							<Legend />
							<Line type="monotone" dataKey="total" stroke="#7c3aed" strokeWidth={3} name="Total Payroll ($K)" />
						</LineChart>
					</ResponsiveContainer>
				</ChartCard>

				<ChartCard title="Department Payroll Distribution" subtitle="Percentage breakdown">
					<ResponsiveContainer width="100%" height={300}>
						<PieChart>
							<Pie data={departmentCosts} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}%`} outerRadius={90} fill="#8884d8" dataKey="value">
								{departmentCosts.map((entry, index) => (
									<Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
								))}
							</Pie>
							<Tooltip />
						</PieChart>
					</ResponsiveContainer>
				</ChartCard>
			</div>

			<div className="dash-card">
				<div className="dash-card-header">
					<h3 className="dash-card-title">Payroll Records</h3>
					<ExportButtons />
				</div>
				<DataTable columns={payrollColumns} data={payrollData} searchable pageSize={6} />
			</div>
		</DashboardLayout>
	)
}

export default PayrollDashboard
