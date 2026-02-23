import api from './api'

export const getNotifications = (params) => {
	return api.get('/api/notifications', { params })
}

export const markNotificationAsRead = (id) => {
	return api.patch(`/api/notifications/${id}/read`)
}
