import StatCard from '../../components/dashboard/StatCard'
import ActivityChart from '../../components/dashboard/ActivityChart'
import PerformanceChart from '../../components/dashboard/PerformanceChart'
import RecentActivity from '../../components/dashboard/RecentActivity'
import { useApp } from '../../hooks/useApp'

function Dashboard() {
  const { dashboard, notifications } = useApp()

  return (
    <div className="stack-lg">
      <section className="stats-grid">
        <StatCard title="Employees" value={dashboard.kpi.employees} trend="Total workforce" accent="primary" />
        <StatCard title="Active Tasks" value={dashboard.kpi.activeTasks} trend="Open + in progress" accent="warning" />
        <StatCard title="Completed Tasks" value={dashboard.kpi.completedTasks} trend="Closed tasks" accent="success" />
        <StatCard title="Productivity" value={`${dashboard.kpi.productivity}%`} trend="Completion performance" accent="primary" />
      </section>

      <ActivityChart requestsData={dashboard.trend} tasksData={dashboard.workload} />
      <PerformanceChart data={dashboard.departmentPerformance} />
      <RecentActivity items={dashboard.activity} notifications={notifications} />
    </div>
  )
}

export default Dashboard
