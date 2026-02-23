import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import ChartCard from '../../components/dashboard/ChartCard'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { FiUsers, FiUserPlus, FiTrendingDown, FiPlus, FiBriefcase } from 'react-icons/fi'
import { useApp } from '../../hooks/useApp'
import { getAttendanceReport } from '../../services/adminService'
import { getAllLeaves } from '../../services/leaveService'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#10b981', '#ec4899']

function HRDashboard() {
	const { employees, departments, requests } = useApp()
	const [attendanceData, setAttendanceData] = useState([])
	const [leaveRequests, setLeaveRequests] = useState([])

	useEffect(() => {
		const loadHrData = async () => {
			try {
				const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
				const authParsed = authRaw ? JSON.parse(authRaw) : null
				const companyId = authParsed?.user?.companyId || 'default-company'

				const [attendanceRows, leaveRows] = await Promise.all([
					getAttendanceReport(companyId),
					getAllLeaves()
				])

				const attendanceGrouped = (attendanceRows || []).reduce((acc, item) => {
					const key = item.date || '-'
					if (!acc[key]) {
						acc[key] = { date: key, present: 0, absent: 0, leave: 0 }
					}
					acc[key].present += 1
					return acc
				}, {})
				setAttendanceData(Object.values(attendanceGrouped).slice(-7))

				const employeeNameById = employees.reduce((acc, employee) => {
					acc[String(employee.id)] = employee.name
					if (employee.employeeId != null) {
						acc[String(employee.employeeId)] = employee.name
					}
					return acc
				}, {})

				const normalizedLeaves = (leaveRows || []).map((item) => ({
					id: item.id,
					employeeName: employeeNameById[String(item.employeeId)] || item.employeeId || 'Unknown',
					type: item.leaveType || '-',
					startDate: item.fromDate || '',
					endDate: item.toDate || '',
					days: item.fromDate && item.toDate
						? Math.max(1, Math.round((new Date(item.toDate) - new Date(item.fromDate)) / (1000 * 60 * 60 * 24)) + 1)
						: 0,
					status: item.status || 'PENDING'
				}))
				setLeaveRequests(normalizedLeaves)
			} catch {
				setAttendanceData([])
				setLeaveRequests([])
			}
		}

		loadHrData()
	}, [employees])

	const applicants = useMemo(
		() =>
			requests
				.filter((request) => {
					const type = String(request.type || '').toLowerCase()
					const title = String(request.title || '').toLowerCase()
					return type.includes('recruit') || type.includes('hiring') || title.includes('recruit') || title.includes('hiring')
				})
				.map((request) => ({
					id: request.id,
					name: request.requestedBy || 'Candidate',
					position: request.title || request.type || '-',
					department: request.department || '-',
					experience: request.experience || '-',
					appliedDate: request.createdAt ? String(request.createdAt).slice(0, 10) : '-',
					status: request.status || 'Pending'
				})),
		[requests]
	)

	const departmentDistribution = useMemo(() => {
		const counts = employees.reduce((acc, employee) => {
			const key = employee.department || 'Unassigned'
			acc[key] = (acc[key] || 0) + 1
			return acc
		}, {})

		return Object.entries(counts).map(([name, employeeCount]) => ({ name, employeeCount }))
	}, [employees])

	const newHires = useMemo(() => employees.filter((employee) => String(employee.status).toLowerCase() === 'active').length, [employees])
	const attritionRate = 0

	const leaveColumns = [
		{ key: 'employeeName', label: 'Employee', sortable: true },
		{ key: 'type', label: 'Leave Type', sortable: true },
		{ key: 'startDate', label: 'Start Date', sortable: true },
		{ key: 'endDate', label: 'End Date', sortable: true },
		{ key: 'days', label: 'Days', sortable: true },
		{ key: 'status', label: 'Status', sortable: true }
	]

	const applicantColumns = [
		{ key: 'name', label: 'Name', sortable: true },
		{ key: 'position', label: 'Position', sortable: true },
		{ key: 'department', label: 'Department', sortable: true },
		{ key: 'experience', label: 'Experience', sortable: false },
		{ key: 'appliedDate', label: 'Applied Date', sortable: true },
		{ key: 'status', label: 'Status', sortable: true }
	]

	return (
		<DashboardLayout selectedPlan="hr">
			<div className="dash-page-header">
				<div>
					<h1 className="dash-page-title">HR Dashboard</h1>
					<p className="dash-page-subtitle">Talent, attendance, leave, and workforce lifecycle management</p>
				</div>
				<div className="dash-page-actions">
					<button className="dash-btn dash-btn-secondary">
						<FiBriefcase /> View Applicants
					</button>
					<button className="dash-btn dash-btn-primary">
						<FiPlus /> Add Employee
					</button>
				</div>
			</div>

			<div className="dash-grid dash-grid-4">
				<DashboardStatCard title="Active Employees" value={employees.length} change={4.2} icon={FiUsers} color="primary" />
				<DashboardStatCard title="New Hires" value={newHires} change={12.5} icon={FiUserPlus} color="green" />
				<DashboardStatCard title="Attrition Rate" value={`${attritionRate}%`} change={-8.3} icon={FiTrendingDown} color="orange" />
				<DashboardStatCard title="Open Positions" value={applicants.length} change={6.7} icon={FiBriefcase} color="blue" />
			</div>

			<div className="dash-grid dash-grid-2">
				<ChartCard title="Attendance Overview" subtitle="Last 7 days" actions={<ExportButtons />}>
					<ResponsiveContainer width="100%" height={280}>
						<BarChart data={attendanceData}>
							<CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
							<XAxis dataKey="date" stroke="#64748b" />
							<YAxis stroke="#64748b" />
							<Tooltip />
							<Legend />
							<Bar dataKey="present" fill="#10b981" name="Present" stackId="a" />
							<Bar dataKey="absent" fill="#ef4444" name="Absent" stackId="a" />
							<Bar dataKey="leave" fill="#f59e0b" name="On Leave" stackId="a" />
						</BarChart>
					</ResponsiveContainer>
				</ChartCard>

				<ChartCard title="Department Distribution" subtitle="Employee count by department">
					<ResponsiveContainer width="100%" height={280}>
						<PieChart>
							<Pie data={departmentDistribution} cx="50%" cy="50%" labelLine={false} label={({ name, employeeCount }) => `${name}: ${employeeCount}`} outerRadius={85} fill="#8884d8" dataKey="employeeCount">
								{departmentDistribution.map((entry, index) => (
									<Cell key={`dept-${entry.name}`} fill={COLORS[index % COLORS.length]} />
								))}
							</Pie>
							<Tooltip />
						</PieChart>
					</ResponsiveContainer>
				</ChartCard>
			</div>

			<div className="dash-card">
				<div className="dash-card-header">
					<h3 className="dash-card-title">Leave Requests</h3>
					<ExportButtons />
				</div>
				<DataTable columns={leaveColumns} data={leaveRequests} searchable pageSize={5} />
			</div>

			<div className="dash-card">
				<div className="dash-card-header">
					<h3 className="dash-card-title">Applicant Tracking</h3>
					<ExportButtons />
				</div>
				<DataTable columns={applicantColumns} data={applicants} searchable pageSize={5} />
			</div>
		</DashboardLayout>
	)
}

export default HRDashboard
