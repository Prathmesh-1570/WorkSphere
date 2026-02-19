import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

const data = [
  { name: 'Mon', requests: 18 },
  { name: 'Tue', requests: 24 },
  { name: 'Wed', requests: 20 },
  { name: 'Thu', requests: 31 },
  { name: 'Fri', requests: 26 },
  { name: 'Sat', requests: 14 },
  { name: 'Sun', requests: 10 }
]

function DashboardChart() {
  return (
    <section className="panel">
      <div className="panel__header">
        <h3>Weekly Request Volume</h3>
      </div>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="requests" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default DashboardChart
