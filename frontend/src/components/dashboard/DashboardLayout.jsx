import DashboardSidebar from './DashboardSidebar'
import DashboardNavbar from './DashboardNavbar'
import { useAuth } from '../../hooks/useAuth'

function DashboardLayout({ children, selectedPlan }) {
	const { auth } = useAuth()
	const user = auth?.user || { name: 'User', role: 'EMPLOYEE' }
	const effectivePlan = selectedPlan || auth?.subscriptionPlan || auth?.user?.plan || 'all-in-one'

	return (
		<div className="dash-layout">
			<DashboardSidebar selectedPlan={effectivePlan} role={user.role} />
			<div className="dash-main">
				<DashboardNavbar user={user} />
				<main className="dash-content">{children}</main>
			</div>
		</div>
	)
}

export default DashboardLayout
