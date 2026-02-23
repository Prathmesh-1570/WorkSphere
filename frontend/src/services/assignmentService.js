import api from './api'

export const getAssignments = (params) => {
	return api.get('/assignments', { params })
}

export const createAssignment = (payload) => {
	return api.post('/assignments', payload)
}

export const updateAssignment = (id, payload) => {
	return api.put(`/assignments/${id}`, payload)
}

export const deleteAssignment = (id) => {
	return api.delete(`/assignments/${id}`)
}
