import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DataTable from '../../components/dashboard/DataTable'
import Badge from '../../components/common/Badge'
import { FiTrendingUp } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getAdminEmployees, getPerformanceData } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminPerformancePage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [performanceData, setPerformanceData] = useState([])

  useEffect(() => {
    let mounted = true
    const loadPerformance = async () => {
      try {
        const [data, employees] = await Promise.all([
          getPerformanceData(companyId),
          getAdminEmployees(companyId)
        ])

        const employeeNameById = new Map(
          (Array.isArray(employees) ? employees : []).map((employee) => [employee.employeeId, employee.name])
        )

        const normalized = (Array.isArray(data) ? data : []).map((record) => {
          const employeeId = record.employeeId || ''
          const score = Number(record.score || 0)
          return {
            ...record,
            employeeId,
            name: employeeNameById.get(employeeId) || employeeId || 'Unknown',
            period: record.period || '-',
            score: Number.isFinite(score) ? score : 0
          }
        })

        if (mounted) setPerformanceData(normalized)
      } catch {
        if (mounted) setPerformanceData([])
      }
    }
    loadPerformance()
    return () => { mounted = false }
  }, [companyId])

  const avgScore = useMemo(() => {
    if (!performanceData.length) return 0
    return (performanceData.reduce((sum, row) => sum + Number(row.score || 0), 0) / performanceData.length).toFixed(1)
  }, [performanceData])

  const latestPeriod = useMemo(() => {
    if (!performanceData.length) return '-'
    return performanceData[0]?.period || '-'
  }, [performanceData])

  const getPerformanceLevel = (score) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Good'
    if (score >= 70) return 'Satisfactory'
    return 'Needs Improvement'
  }

  const getScoreColor = (score) => {
    if (score >= 90) return 'success'
    if (score >= 80) return 'primary'
    if (score >= 70) return 'warning'
    return 'danger'
  }

  const columns = [
    { key: 'name', label: 'Employee', sortable: true },
    { key: 'period', label: 'Period', sortable: true },
    {
      key: 'score',
      label: 'Score',
      render: (val) => <Badge text={`${val || 0}`} type={getScoreColor(val || 0)} />
    },
    {
      key: 'score',
      label: 'Level',
      render: (val) => <Badge text={getPerformanceLevel(val)} type={getScoreColor(val)} />
    }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Performance Management</h1>
        <p className="dash-page-subtitle">Track employee performance and ratings</p>
      </div>

      <div className="dash-grid dash-grid-3">
        <DashboardStatCard title="Average Score" value={`${avgScore}/100`} icon={FiTrendingUp} color="primary" />
        <DashboardStatCard title="Reviewed" value={performanceData.length} icon={FiTrendingUp} color="green" />
        <DashboardStatCard title="Latest Period" value={latestPeriod} icon={FiTrendingUp} color="purple" />
      </div>

      <div className="dash-grid dash-grid-2">
        <div className="dash-card">
          <h3 className="dash-card-title">Performance Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" style={{ fontSize: '12px' }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="score" fill="#3498db" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Performance Details</h3>
          <DataTable columns={columns} data={performanceData} />
        </div>
      </div>
    </DashboardLayout>
  )
}
