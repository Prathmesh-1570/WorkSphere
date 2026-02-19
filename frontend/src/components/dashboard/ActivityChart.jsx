import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts'

function ActivityChart({ requestsData, tasksData }) {
  return (
    <section className="grid-two">
      <div className="card chart-card">
        <h3>Requests per Month</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={requestsData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="requests" stroke="#2563eb" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="card chart-card">
        <h3>Task Completion</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={tasksData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="completed" fill="#22c55e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default ActivityChart
