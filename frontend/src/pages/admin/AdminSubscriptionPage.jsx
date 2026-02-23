import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import Badge from '../../components/common/Badge'
import { FiTrendingUp, FiCheckCircle } from 'react-icons/fi'
import { getSubscriptionPlan } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminSubscriptionPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [plan, setPlan] = useState({
    planName: 'all-in-one',
    currentEmployees: 0,
    employeeLimit: 1,
    currentManagers: 0,
    managerLimit: 1,
    status: 'ACTIVE',
    enabledModules: [],
    features: []
  })

  useEffect(() => {
    let mounted = true
    const loadPlan = async () => {
      try {
        const data = await getSubscriptionPlan(companyId)
        if (mounted && data) {
          setPlan((prev) => ({
            ...prev,
            ...data,
            enabledModules: Array.isArray(data.enabledModules) ? data.enabledModules : [],
            features: Array.isArray(data.features) ? data.features : []
          }))
        }
      } catch {
        // keep defaults
      }
    }
    loadPlan()
    return () => { mounted = false }
  }, [companyId])

  const usagePercentage = (plan.currentEmployees / plan.employeeLimit) * 100
  const managerUsagePercentage = (plan.currentManagers / plan.managerLimit) * 100

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Subscription Management</h1>
        <p className="dash-page-subtitle">Manage your plan and features</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h2>
            Current Plan: <Badge text={plan.planName === 'all-in-one' ? 'All-In-One' : plan.planName} type="warning" />
          </h2>
        </div>

        <div className="dash-grid dash-grid-3">
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h4 style={{ margin: '0 0 15px 0' }}>Employee Usage</h4>
            <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>
              {plan.currentEmployees} / {plan.employeeLimit}
            </p>
            <div style={{ height: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${usagePercentage}%`,
                backgroundColor: usagePercentage > 90 ? '#e74c3c' : usagePercentage > 70 ? '#f39c12' : '#2ecc71'
              }} />
            </div>
            <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: '#999' }}>{usagePercentage.toFixed(1)}% used</p>
          </div>

          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h4 style={{ margin: '0 0 15px 0' }}>Manager Usage</h4>
            <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>
              {plan.currentManagers} / {plan.managerLimit}
            </p>
            <div style={{ height: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${managerUsagePercentage}%`,
                backgroundColor: managerUsagePercentage > 90 ? '#e74c3c' : managerUsagePercentage > 70 ? '#f39c12' : '#2ecc71'
              }} />
            </div>
            <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: '#999' }}>{managerUsagePercentage.toFixed(1)}% used</p>
          </div>

          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h4 style={{ margin: '0 0 15px 0' }}>Plan Status</h4>
            <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>Current Status</p>
            <Badge text={plan.status} type={plan.status === 'ACTIVE' ? 'success' : 'danger'} />
          </div>
        </div>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <h4 style={{ margin: '0 0 15px 0' }}>Enabled Modules</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
          {plan.enabledModules.map((module, idx) => (
            <div key={idx} style={{ background: '#e8f5e9', padding: '10px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '8px', color: '#2ecc71' }}>✓</span>
              <span style={{ fontSize: '14px' }}>{module}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-card">
        <h4 style={{ margin: '0 0 15px 0' }}>Plan Features</h4>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {plan.features.map((feature, idx) => (
            <li key={idx} style={{ padding: '10px 0', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '10px', color: '#2ecc71', fontSize: '18px' }}>✓</span>
              <span style={{ fontSize: '14px' }}>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </DashboardLayout>
  )
}
