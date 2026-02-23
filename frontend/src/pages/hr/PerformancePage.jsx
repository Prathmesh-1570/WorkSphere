import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { getPerformanceData } from '../../services/adminService'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function PerformancePage() {
  const [performanceData, setPerformanceData] = useState([])

  useEffect(() => {
    const loadPerformance = async () => {
      try {
        const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
        const authParsed = authRaw ? JSON.parse(authRaw) : null
        const companyId = authParsed?.user?.companyId || 'default-company'

        const rows = await getPerformanceData(companyId)
        const normalized = (rows || []).map((item) => {
          const baseScore = Number(item.score || 0)
          return {
            month: item.period || '-',
            score: Number.isFinite(baseScore) ? baseScore : 0
          }
        })
        setPerformanceData(normalized)
      } catch {
        setPerformanceData([])
      }
    }

    loadPerformance()
  }, [])

  return (
    <DashboardLayout selectedPlan="hr">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Performance</h1>
          <p className="dash-page-subtitle">Performance scores by review period</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Productivity Trend" subtitle="Multi-metric performance" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={3} name="Score" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="dash-card">
          <h3 className="dash-card-title">Recommended actions</h3>
          <p className="dash-text-muted">
            Use performance trends to identify coaching opportunities, prioritize training, and align staffing to demand.
          </p>
          <div className="dash-quick-actions">
            <div className="dash-grid dash-grid-2">
              <button className="dash-action-card">
                <span className="dash-action-label">Create review cycle</span>
              </button>
              <button className="dash-action-card">
                <span className="dash-action-label">Open feedback survey</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default PerformancePage

