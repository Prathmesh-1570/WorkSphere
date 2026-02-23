import { Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useUpgrade } from '../../hooks/useUpgrade'
import { getPlanHomePath, isModuleAllowed, normalizePlan, PLAN_IDS } from '../../utils/plan'

function pickUpgradeTarget(lockedModule) {
  // Minimal mapping: modules that imply a specific add-on plan.
  if (String(lockedModule || '').startsWith('payroll')) return PLAN_IDS.ALL_IN_ONE
  if (String(lockedModule || '').startsWith('hr')) return PLAN_IDS.ALL_IN_ONE
  if (String(lockedModule || '').startsWith('schedule')) return PLAN_IDS.ALL_IN_ONE
  return PLAN_IDS.ALL_IN_ONE
}

function PlanRoute({ children, moduleId, moduleLabel = 'This feature' }) {
  const { auth } = useAuth()
  const { openUpgrade } = useUpgrade()
  const location = useLocation()

  const plan = normalizePlan(auth?.user?.plan || sessionStorage.getItem('selectedPlan') || 'all-in-one')

  const allowed = moduleId ? isModuleAllowed(plan, moduleId) : true

  useEffect(() => {
    if (!allowed) {
      openUpgrade({
        lockedModule: moduleId,
        lockedModuleLabel: moduleLabel,
        fromPlan: plan,
        targetPlan: pickUpgradeTarget(moduleId)
      })
    }
  }, [allowed, moduleId, moduleLabel, openUpgrade, plan])

  if (!allowed) {
    return <Navigate to={getPlanHomePath(plan)} replace state={{ from: location }} />
  }

  return children
}

export default PlanRoute

