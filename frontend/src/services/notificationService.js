import api from './api'
import { normalizeRole, ROLE_IDS } from '../utils/role'

const NOTIFICATIONS_KEY = 'worksphere_notifications_v1'

const getAuthUser = () => {
	const raw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
	if (!raw) return null

	try {
		return JSON.parse(raw)?.user || null
	} catch {
		return null
	}
}

const getCurrentUserScope = () => {
	const user = getAuthUser()
	return {
		user,
		userId: user?.id != null ? String(user.id) : '',
		role: normalizeRole(user?.role)
	}
}

const toArray = (value) => {
	if (Array.isArray(value)) return value.filter(Boolean)
	if (value == null || value === '') return []
	return [value]
}

const normalizeRoleList = (roles) =>
	toArray(roles).map((role) => normalizeRole(role))

const isVisibleForScope = (item, scope) => {
	const recipientRoles = normalizeRoleList(item?.recipientRoles || item?.roles || item?.recipientRole)
	const recipientUserIds = toArray(item?.recipientUserIds || item?.users || item?.recipientUserId).map((id) => String(id))

	const matchesRole = recipientRoles.length === 0 || recipientRoles.includes(scope.role)
	const matchesUser = recipientUserIds.length === 0 || recipientUserIds.includes(scope.userId)

	return matchesRole && matchesUser
}

const readLocalRows = () => {
	try {
		const raw = localStorage.getItem(NOTIFICATIONS_KEY)
		if (!raw) return []
		const rows = JSON.parse(raw)
		return Array.isArray(rows) ? rows : []
	} catch {
		return []
	}
}

const writeLocalRows = (rows) => {
	localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(rows))
}

const normalizeItemForUser = (item, scope) => {
	const readBy = toArray(item?.readBy).map((id) => String(id))
	const read = Boolean(item?.read) || (scope.userId ? readBy.includes(scope.userId) : false)

	return {
		...item,
		id: item.id,
		message: item.message || item.title || '',
		type: item.type || 'Info',
		date: item.createdAt || item.date || '',
		read,
		readBy
	}
}

const getLocalNotifications = (scope) => {
	const rows = readLocalRows()
	return rows
		.filter((item) => isVisibleForScope(item, scope))
		.map((item) => normalizeItemForUser(item, scope))
		.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
}

export const getNotifications = (params) => {
	const scope = {
		...getCurrentUserScope(),
		role: normalizeRole(params?.role || getCurrentUserScope().role),
		userId: String(params?.userId || getCurrentUserScope().userId || '')
	}

	const requestParams = {
		...params,
		role: scope.role,
		userId: scope.userId
	}

	return api
		.get('/api/notifications', { params: requestParams })
		.then((response) => {
			const rows = response?.data || []
			const normalized = rows
				.filter((item) => isVisibleForScope(item, scope))
				.map((item) => normalizeItemForUser(item, scope))
			return { data: normalized }
		})
		.catch(() => ({ data: getLocalNotifications(scope) }))
}

export const createNotification = async (payload) => {
	const scope = getCurrentUserScope()
	const date = payload?.date || new Date().toISOString()
	const localItem = {
		id: payload?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		message: payload?.message || payload?.title || 'Notification',
		type: payload?.type || 'Info',
		date,
		createdAt: date,
		recipientRoles: normalizeRoleList(payload?.recipientRoles || payload?.roles || payload?.recipientRole),
		recipientUserIds: toArray(payload?.recipientUserIds || payload?.recipientUserId).map((entry) => String(entry)),
		createdByUserId: payload?.createdByUserId || scope.userId,
		createdByRole: normalizeRole(payload?.createdByRole || scope.role),
		readBy: toArray(payload?.readBy).map((entry) => String(entry))
	}

	try {
		const response = await api.post('/api/notifications', payload)
		return response
	} catch {
		const rows = readLocalRows()
		rows.unshift(localItem)
		writeLocalRows(rows)
		return { data: localItem }
	}
}

export const createRoleNotification = (payload) => createNotification(payload)

export const markNotificationAsRead = (id, options = {}) => {
	const scope = {
		...getCurrentUserScope(),
		userId: String(options?.userId || getCurrentUserScope().userId || '')
	}

	return api.patch(`/api/notifications/${id}/read`)
		.catch(() => {
			const rows = readLocalRows()
			const next = rows.map((item) => {
				if (String(item.id) !== String(id)) return item
				const readBy = toArray(item.readBy).map((entry) => String(entry))
				const mergedReadBy = scope.userId && !readBy.includes(scope.userId) ? [...readBy, scope.userId] : readBy
				return {
					...item,
					read: true,
					readBy: mergedReadBy
				}
			})
			writeLocalRows(next)
			return { data: { id, read: true } }
		})
}

export const markAllNotificationsAsRead = async (ids = [], options = {}) => {
	await Promise.all(ids.map((id) => markNotificationAsRead(id, options)))
}
