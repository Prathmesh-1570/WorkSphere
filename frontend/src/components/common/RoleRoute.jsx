import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getRoleHomePath, normalizeRole } from '../../utils/role'

function RoleRoute({ children, allowedRoles = [] }) {
	const { auth } = useAuth()
	const location = useLocation()
	const role = normalizeRole(auth?.user?.role)

	if (!allowedRoles.length) {
		return children
	}

	if (!allowedRoles.includes(role)) {
		return <Navigate to={getRoleHomePath(role)} replace state={{ from: location }} />
	}

	return children
}

export default RoleRoute
