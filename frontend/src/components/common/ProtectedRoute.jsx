import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getPlanHomePath, normalizePlan, shouldCompleteOnboarding } from '../../utils/plan'

function ProtectedRoute({ children, allowBeforeOnboarding = false }) {
  const { auth } = useAuth()
  const location = useLocation()
  const plan = normalizePlan(auth?.subscriptionPlan || auth?.user?.plan || 'all-in-one')

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!allowBeforeOnboarding && shouldCompleteOnboarding(auth?.user)) {
    return <Navigate to="/onboarding" replace state={{ from: location }} />
  }

  if (allowBeforeOnboarding && !shouldCompleteOnboarding(auth?.user)) {
    return <Navigate to={getPlanHomePath(plan)} replace />
  }

  return children
}

export default ProtectedRoute
