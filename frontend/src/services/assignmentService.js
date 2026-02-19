import api from './api'

export const getAssignments = (params) => api.get('/assignments', { params })
export const createAssignment = (payload) => api.post('/assignments', payload)
export const updateAssignment = (id, payload) => api.put(`/assignments/${id}`, payload)
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`)
