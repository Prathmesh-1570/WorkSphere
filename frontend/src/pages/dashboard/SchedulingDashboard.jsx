import { useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import ChartCard from '../../components/dashboard/ChartCard'
import DataTable from '../../components/dashboard/DataTable'
import CalendarView from '../../components/dashboard/CalendarView'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { FiClock, FiAlertCircle, FiCalendar, FiUsers, FiPlus } from 'react-icons/fi'
import { useApp } from '../../hooks/useApp'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function SchedulingDashboard() {
	const { schedules, employees } = useApp()

	const shifts = useMemo(
		() =>
			schedules.map((item) => ({
				id: item.id,
				employeeName: item.employee,
				date: item.date,
				startTime: item.shift === 'Night' ? '21:00' : item.shift === 'Evening' ? '13:00' : '09:00',
				endTime: item.shift === 'Night' ? '05:00' : item.shift === 'Evening' ? '21:00' : '17:00',
				department: item.department,
				status: 'Assigned'
			})),
		[schedules]
	)

	const weeklySchedule = [
		{ day: 'Mon', scheduled: 45, available: 50 },
		{ day: 'Tue', scheduled: 48, available: 50 },
		{ day: 'Wed', scheduled: 42, available: 50 },
		{ day: 'Thu', scheduled: 47, available: 50 },
		{ day: 'Fri', scheduled: 50, available: 50 },
		{ day: 'Sat', scheduled: 38, available: 45 },
		{ day: 'Sun', scheduled: 32, available: 40 }
	]

	const scheduledHours = shifts.length * 8
	const unassignedShifts = shifts.filter((shift) => !shift.employeeName).length
	const overtimeRisk = shifts.length ? Math.min(100, Math.round((unassignedShifts / shifts.length) * 100)) : 0

	const shiftColumns = [
		{ key: 'employeeName', label: 'Employee', sortable: true },
		{ key: 'date', label: 'Date', sortable: true },
		{ key: 'startTime', label: 'Start Time', sortable: false },
		{ key: 'endTime', label: 'End Time', sortable: false },
		{ key: 'department', label: 'Department', sortable: true },
		{
			key: 'status',
			label: 'Status',
			sortable: true,
			render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
		}
	]

	return (
		<DashboardLayout selectedPlan="scheduling">
			<div className="dash-page-header">
				<div>
					<h1 className="dash-page-title">Scheduling Dashboard</h1>
					<p className="dash-page-subtitle">Employee scheduling, staffing, and conflict monitoring</p>
				</div>
				<div className="dash-page-actions">
					<button className="dash-btn dash-btn-secondary">
						<FiCalendar /> View Calendar
					</button>
					<button className="dash-btn dash-btn-primary">
						<FiPlus /> Add Shift
					</button>
				</div>
			</div>

			<div className="dash-grid dash-grid-4">
				<DashboardStatCard title="Scheduled Hours" value={scheduledHours} change={3.2} icon={FiClock} color="primary" />
				<DashboardStatCard title="Unassigned Shifts" value={unassignedShifts} change={-15.4} icon={FiAlertCircle} color="orange" />
				<DashboardStatCard title="Overtime Risk" value={`${overtimeRisk}%`} change={8.1} icon={FiAlertCircle} color="red" />
				<DashboardStatCard title="Available Staff" value={employees.filter((employee) => employee.status === 'Active').length} change={2.0} icon={FiUsers} color="green" />
			</div>

			<div className="dash-grid dash-grid-2">
				<ChartCard title="Weekly Schedule Overview" subtitle="Scheduled vs available employees" actions={<ExportButtons />}>
					<ResponsiveContainer width="100%" height={300}>
						<BarChart data={weeklySchedule}>
							<CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
							<XAxis dataKey="day" stroke="#64748b" />
							<YAxis stroke="#64748b" />
							<Tooltip />
							<Legend />
							<Bar dataKey="scheduled" fill="#7c3aed" name="Scheduled" />
							<Bar dataKey="available" fill="#06b6d4" name="Available" />
						</BarChart>
					</ResponsiveContainer>
				</ChartCard>

				<div className="dash-card">
					<CalendarView shifts={shifts} />
				</div>
			</div>

			<div className="dash-card">
				<div className="dash-card-header">
					<h3 className="dash-card-title">Shift Assignment Table</h3>
					<ExportButtons />
				</div>
				<DataTable columns={shiftColumns} data={shifts} searchable pageSize={8} />
			</div>
		</DashboardLayout>
	)
}

export default SchedulingDashboard
