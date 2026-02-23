import { DASH_MODULES } from './plan'

export const ROLE_IDS = {
	ADMIN: 'admin',
	MANAGER: 'manager',
	EMPLOYEE: 'employee'
}

export const ROLE_LABELS = {
	[ROLE_IDS.ADMIN]: 'Admin',
	[ROLE_IDS.MANAGER]: 'Manager',
	[ROLE_IDS.EMPLOYEE]: 'Employee'
}

export function normalizeRole(role) {
	const raw = String(role || '').toLowerCase()
	if (raw.includes('admin')) return ROLE_IDS.ADMIN
	if (raw.includes('manager')) return ROLE_IDS.MANAGER
	return ROLE_IDS.EMPLOYEE
}

export const ROLE_ALLOWED_MODULES = {
	[ROLE_IDS.ADMIN]: Object.values(DASH_MODULES),
	[ROLE_IDS.MANAGER]: [
		DASH_MODULES.OVERVIEW,
		DASH_MODULES.SCHEDULING_DASHBOARD,
		DASH_MODULES.SHIFTS,
		DASH_MODULES.AVAILABILITY,
		DASH_MODULES.EMPLOYEES,
		DASH_MODULES.REPORTS,
		DASH_MODULES.ANALYTICS,
		DASH_MODULES.SETTINGS
	],
	[ROLE_IDS.EMPLOYEE]: [
		DASH_MODULES.SCHEDULING_DASHBOARD,
		DASH_MODULES.SCHEDULE_CALENDAR,
		DASH_MODULES.REPORTS
	]
}

export function isModuleAllowedForRole(role, moduleId) {
	const normalized = normalizeRole(role)
	const allowed = ROLE_ALLOWED_MODULES[normalized] || ROLE_ALLOWED_MODULES[ROLE_IDS.EMPLOYEE]
	return allowed.includes(moduleId)
}

export function getRoleHomePath(role) {
	const normalized = normalizeRole(role)
	if (normalized === ROLE_IDS.ADMIN) return '/dash/admin'
	if (normalized === ROLE_IDS.MANAGER) return '/dash/manager'
	return '/dash/employee'
}
