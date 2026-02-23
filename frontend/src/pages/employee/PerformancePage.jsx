import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import ChartCard from '../../components/dashboard/ChartCard'
import { FiTrendingUp, FiTarget, FiMessageSquare } from 'react-icons/fi'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getMyPerformance } from '../../services/performanceService'

const numberValue = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const getPerformanceLevel = (score) => {
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Good'
  if (score >= 70) return 'Satisfactory'
  return 'Needs Improvement'
}

function EmployeePerformancePage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadPerformance = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getMyPerformance()
        const normalized = (Array.isArray(data) ? data : []).map((record, idx) => ({
          id: record?.id || `perf-${idx}`,
          period: record?.period || '-',
          score: numberValue(record?.score),
          goalsAchieved: numberValue(record?.goalsAchieved),
          managerRating: numberValue(record?.managerRating),
          feedback: record?.feedback || '-',
          reviewDate: record?.reviewDate || '-',
          kpiScore: Math.round(numberValue(record?.score) * 0.7 + numberValue(record?.managerRating) * 20 * 0.3)
        }))

        const sorted = normalized.sort((a, b) => {
          const aDate = new Date(a.reviewDate).getTime()
          const bDate = new Date(b.reviewDate).getTime()
          if (Number.isNaN(aDate) && Number.isNaN(bDate)) return 0
          if (Number.isNaN(aDate)) return 1
          if (Number.isNaN(bDate)) return -1
          return bDate - aDate
        })

        setRecords(sorted)
      } catch (err) {
        console.error('Performance load error:', err)
        setError(err?.response?.data?.message || err?.message || 'Failed to load performance data')
        setRecords([])
      } finally {
        setLoading(false)
      }
    }

    loadPerformance()
  }, [])

  const latest = records[0]

  const summary = useMemo(() => {
    if (records.length === 0) {
      return {
        avgScore: 0,
        avgKpi: 0,
        totalGoals: 0,
        avgRating: 0,
        latestFeedback: '-'
      }
    }

    const totalScore = records.reduce((sum, r) => sum + numberValue(r.score), 0)
    const totalKpi = records.reduce((sum, r) => sum + numberValue(r.kpiScore), 0)
    const totalGoals = records.reduce((sum, r) => sum + numberValue(r.goalsAchieved), 0)
    const totalRating = records.reduce((sum, r) => sum + numberValue(r.managerRating), 0)

    return {
      avgScore: totalScore / records.length,
      avgKpi: totalKpi / records.length,
      totalGoals,
      avgRating: totalRating / records.length,
      latestFeedback: latest?.feedback || '-'
    }
  }, [records, latest])

  const trendData = useMemo(() => {
    const ascending = [...records].reverse()
    return ascending.map((row) => ({
      period: row.period,
      score: numberValue(row.score),
      kpiScore: numberValue(row.kpiScore)
    }))
  }, [records])

  const columns = [
    { key: 'period', label: 'Review Period', sortable: true },
    {
      key: 'score',
      label: 'Performance Score',
      sortable: true,
      render: (value) => `${numberValue(value).toFixed(0)}/100`
    },
    {
      key: 'kpiScore',
      label: 'KPI Score',
      sortable: true,
      render: (value) => `${numberValue(value).toFixed(0)}%`
    },
    {
      key: 'goalsAchieved',
      label: 'Goals Achieved',
      sortable: true,
      render: (value) => numberValue(value).toFixed(0)
    },
    {
      key: 'managerRating',
      label: 'Manager Rating',
      sortable: true,
      render: (value) => `${numberValue(value).toFixed(1)}/5`
    },
    {
      key: 'score',
      label: 'Level',
      sortable: true,
      render: (value) => getPerformanceLevel(numberValue(value))
    },
    { key: 'feedback', label: 'Feedback', sortable: false },
    { key: 'reviewDate', label: 'Review Date', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">My Performance</h1>
          <p className="dash-page-subtitle">Employee performance scores, KPI tracking, goals, feedback, and reviews</p>
        </div>
      </div>

      {error && (
        <div className="dash-card" style={{ backgroundColor: '#fee', borderLeftColor: '#dc3545' }}>
          <p style={{ color: '#dc3545' }}>{error}</p>
        </div>
      )}

      <div className="dash-grid dash-grid-4">
        <DashboardStatCard title="Current Score" value={`${numberValue(latest?.score).toFixed(0)}/100`} icon={FiTrendingUp} color="primary" />
        <DashboardStatCard title="KPI Tracking" value={`${summary.avgKpi.toFixed(0)}%`} icon={FiTarget} color="green" />
        <DashboardStatCard title="Goals Achieved" value={summary.totalGoals.toFixed(0)} icon={FiTarget} color="orange" />
        <DashboardStatCard title="Manager Rating" value={`${summary.avgRating.toFixed(1)}/5`} icon={FiMessageSquare} color="purple" />
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Performance Trend" subtitle="Review-over-review score and KPI progression">
          {loading ? (
            <p>Loading performance trend...</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#6366f1" fill="#6366f122" name="Performance Score" />
                <Area type="monotone" dataKey="kpiScore" stroke="#10b981" fill="#10b98122" name="KPI Score" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <div className="dash-card">
          <h3 className="dash-card-title">Latest Review Feedback</h3>
          {loading ? (
            <p>Loading latest review...</p>
          ) : (
            <>
              <p style={{ marginBottom: '0.75rem' }}>{summary.latestFeedback}</p>
              <p className="dash-text-muted">Review period: {latest?.period || '-'}</p>
              <p className="dash-text-muted">Review date: {latest?.reviewDate || '-'}</p>
            </>
          )}
        </div>
      </div>

      <div className="dash-card">
        <h3 className="dash-card-title">Performance Reviews</h3>
        {loading ? (
          <p>Loading performance reviews...</p>
        ) : (
          <DataTable columns={columns} data={records} searchable={false} pageSize={8} />
        )}
      </div>
    </DashboardLayout>
  )
}

export default EmployeePerformancePage
