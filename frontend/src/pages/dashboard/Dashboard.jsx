import StatCard from '../../components/dashboard/StatCard'
import ActivityChart from '../../components/dashboard/ActivityChart'
import RecentActivity from '../../components/dashboard/RecentActivity'

const requestChartData = [
  { month: 'Jan', requests: 38 },
  { month: 'Feb', requests: 42 },
  { month: 'Mar', requests: 57 },
  { month: 'Apr', requests: 49 },
  { month: 'May', requests: 63 },
  { month: 'Jun', requests: 55 }
]

const taskData = [
  { name: 'Week 1', completed: 20 },
  { name: 'Week 2', completed: 28 },
  { name: 'Week 3', completed: 24 },
  { name: 'Week 4', completed: 32 }
]

const recentActivity = [
  { id: 1, message: 'Mira assigned 2 new tasks to Operations team', time: '10 minutes ago' },
  { id: 2, message: 'Compliance request #REQ-120 moved to In Progress', time: '28 minutes ago' },
  { id: 3, message: 'Payroll department updated monthly staffing plan', time: '1 hour ago' }
]

const notifications = [
  { id: 1, message: 'Server maintenance scheduled at 11 PM', date: 'Today' },
  { id: 2, message: '3 overdue requests require review', date: 'Today' },
  { id: 3, message: 'Assignment approval pending from HR manager', date: 'Yesterday' }
]

function Dashboard() {
  return (
    <div className="stack-lg">
      <section className="stats-grid">
        <StatCard title="Total Employees" value="248" trend="+8 this month" accent="primary" />
        <StatCard title="Active Requests" value="67" trend="+4 from last week" accent="warning" />
        <StatCard title="Completed Tasks" value="391" trend="+22 today" accent="success" />
        <StatCard title="Pending Assignments" value="29" trend="5 need attention" accent="warning" />
      </section>

      <ActivityChart requestsData={requestChartData} tasksData={taskData} />
      <RecentActivity items={recentActivity} notifications={notifications} />
    </div>
  )
}

export default Dashboard
