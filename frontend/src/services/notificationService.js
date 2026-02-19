import api from './api'

export const getNotifications = (params) => api.get('/notifications', { params })
export const markNotificationAsRead = (id) => api.patch(`/notifications/${id}/read`)
