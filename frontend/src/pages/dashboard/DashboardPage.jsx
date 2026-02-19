import SummaryCard from '../../components/common/SummaryCard'
import DashboardChart from '../../components/dashboard/DashboardChart'
import ActivityPanel from '../../components/dashboard/ActivityPanel'

function DashboardPage() {
  return (
    <section>
      <div className="grid-cards">
        <SummaryCard title="Total Employees" value="148" trend="+8 this month" icon="👥" />
        <SummaryCard title="Active Requests" value="34" trend="6 urgent" icon="📝" />
        <SummaryCard title="Completed Tasks" value="219" trend="92% completion" icon="✅" />
      </div>

      <div className="grid-panels">
        <DashboardChart />
        <ActivityPanel />
      </div>
    </section>
  )
}

export default DashboardPage
