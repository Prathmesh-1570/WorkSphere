import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getPlanHomePath, normalizePlan, shouldCompleteOnboarding } from '../../utils/plan'
import { getRoleHomePath } from '../../utils/role'

function DashIndexRedirect() {
  const { auth } = useAuth()

  if (shouldCompleteOnboarding(auth?.user)) {
    return <Navigate to="/onboarding" replace />
  }

  if (auth?.user?.role) {
    return <Navigate to={getRoleHomePath(auth.user.role)} replace />
  }

  const plan = normalizePlan(auth?.user?.plan || sessionStorage.getItem('selectedPlan') || 'all-in-one')
  return <Navigate to={getPlanHomePath(plan)} replace />
}

export default DashIndexRedirect

