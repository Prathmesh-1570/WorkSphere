import api from './api'

export const getRequests = (params) => {
	return api.get('/api/requests', { params })
}

export const getRequestById = (id) => {
	return api.get(`/api/requests/${id}`)
}

export const createRequest = (payload) => {
	return api.post('/api/requests', payload)
}

export const updateRequest = (id, payload) => {
	return api.put(`/api/requests/${id}`, payload)
}

export const deleteRequest = (id) => {
	return api.delete(`/api/requests/${id}`)
}
