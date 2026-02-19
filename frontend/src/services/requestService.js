import api from './api'

export const getRequests = (params) => api.get('/requests', { params })
export const getRequestById = (id) => api.get(`/requests/${id}`)
export const createRequest = (payload) => api.post('/requests', payload)
export const updateRequest = (id, payload) => api.put(`/requests/${id}`, payload)
export const deleteRequest = (id) => api.delete(`/requests/${id}`)
