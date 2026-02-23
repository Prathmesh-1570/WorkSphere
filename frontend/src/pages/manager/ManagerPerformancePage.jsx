import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { getManagerPerformance, getManagerTeam, createPerformanceReview } from '../../services/managerService'

function ManagerPerformancePage() {
  const [performance, setPerformance] = useState([])
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [review, setReview] = useState({ employeeId: '', score: '', goalsAchieved: '', managerRating: '', feedback: '', period: '' })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [perfData, teamData] = await Promise.all([
        getManagerPerformance(),
        getManagerTeam()
      ])

      const safeTeam = Array.isArray(teamData) ? teamData : []
      const teamMap = new Map()
      safeTeam.forEach((member) => {
        if (member?.employeeId) teamMap.set(member.employeeId, member)
        if (member?.id) teamMap.set(member.id, member)
      })
      const normalizedPerformance = (Array.isArray(perfData) ? perfData : []).map((record) => {
        const userId = record.userId || record.employeeId || '-'
        const member = teamMap.get(userId)
        return {
          ...record,
          employeeId: userId,
          employeeName: member?.name || record.employeeName || userId || 'Unknown',
          department: member?.department || '-',
          score: Number(record.score || 0)
        }
      })

      setPerformance(normalizedPerformance)
      setTeam(safeTeam)
      if (safeTeam.length > 0) {
        setReview((prev) => ({ ...prev, employeeId: safeTeam[0].employeeId || safeTeam[0].id || '' }))
      }
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async () => {
    if (submitting) return
    if (!review.employeeId || review.score === '') {
      alert('Please fill in all fields')
      return
    }
    if (Number(review.score) < 0 || Number(review.score) > 100) {
      alert('Score must be between 0 and 100')
      return
    }
    if (review.managerRating !== '' && (Number(review.managerRating) < 0 || Number(review.managerRating) > 5)) {
      alert('Manager rating must be between 0 and 5')
      return
    }
    try {
      setSubmitting(true)
      await createPerformanceReview({
        userId: review.employeeId,
        score: Number(review.score),
        goalsAchieved: review.goalsAchieved === '' ? undefined : Number(review.goalsAchieved),
        managerRating: review.managerRating === '' ? undefined : Number(review.managerRating),
        feedback: review.feedback,
        period: review.period || undefined
      })
      await loadData()
      setIsOpen(false)
      setReview({ employeeId: team[0]?.employeeId || team[0]?.id || '', score: '', goalsAchieved: '', managerRating: '', feedback: '', period: '' })
    } catch (err) {
      console.error('Failed to submit review:', err)
      alert(err?.response?.data?.message || err?.response?.data || err?.message || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    { key: 'employeeId', label: 'Employee ID', sortable: true },
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    {
      key: 'score',
      label: 'Score',
      sortable: true,
      render: (value) => <Badge text={`${value || 0}`} type={value >= 85 ? 'success' : value >= 75 ? 'warning' : 'danger'} />
    },
    { key: 'feedback', label: 'Feedback', sortable: false }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Performance Management</h1>
        </div>
        <div className="dash-card">
          <p>Loading performance data...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Performance Management</h1>
          <p className="dash-page-subtitle">Employee performance scores, KPI tracking, goals, feedback, and reviews</p>
        </div>
        <div className="dash-page-actions">
          <button className="dash-btn dash-btn-primary" onClick={() => setIsOpen(true)}>Submit Review</button>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Team Performance</h3></div>
        <DataTable columns={columns} data={performance} searchable pageSize={10} />
      </div>

      <Modal title="Performance Review" isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="review-employee">Employee</label>
            <select id="review-employee" value={review.employeeId} onChange={(e) => setReview((prev) => ({ ...prev, employeeId: e.target.value }))}>
              <option value="">Select employee</option>
              {team.map((member) => (
                <option key={member.id || member.employeeId} value={member.employeeId || member.id}>{member.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="review-score">Score (0-100)</label>
            <input id="review-score" type="number" min="0" max="100" value={review.score} onChange={(e) => setReview((prev) => ({ ...prev, score: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="review-period">Period (optional)</label>
            <input id="review-period" type="text" value={review.period} onChange={(e) => setReview((prev) => ({ ...prev, period: e.target.value }))} placeholder="e.g., 2026-Q2" />
          </div>
          <div className="form-field">
            <label htmlFor="review-goals">Goals Achieved</label>
            <input id="review-goals" type="number" min="0" value={review.goalsAchieved} onChange={(e) => setReview((prev) => ({ ...prev, goalsAchieved: e.target.value }))} />
          </div>
          <div className="form-field">
            <label htmlFor="review-rating">Manager Rating (0-5)</label>
            <input id="review-rating" type="number" min="0" max="5" step="0.1" value={review.managerRating} onChange={(e) => setReview((prev) => ({ ...prev, managerRating: e.target.value }))} />
          </div>
          <div className="form-field form-full-width">
            <label htmlFor="review-feedback">Feedback</label>
            <textarea id="review-feedback" value={review.feedback} onChange={(e) => setReview((prev) => ({ ...prev, feedback: e.target.value }))} placeholder="Enter performance feedback" />
          </div>
        </div>
        <div className="inline-actions" style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={handleSubmitReview} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</button>
          <button className="btn btn-ghost" onClick={() => setIsOpen(false)} disabled={submitting}>Cancel</button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default ManagerPerformancePage
