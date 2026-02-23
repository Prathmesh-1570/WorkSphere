import api from './api'

export const createEmployeeRequest = (payload) => api.post('/api/requests/create', payload)

export const getEmployeeRequests = () => api.get('/api/requests/my-requests')

export const cancelEmployeeRequest = (id) => api.delete(`/api/requests/cancel/${id}`)
