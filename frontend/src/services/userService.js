import api from './api'

export const getCurrentUser = async () => {
	const response = await api.get('/api/portal/user/me')
	return response.data
}

export const getUsers = async (params) => {
	const response = await api.get('/users', { params })
	return response.data
}

export const getUserById = async (id) => {
	const response = await api.get(`/users/${id}`)
	return response.data
}

export const createUser = async (payload) => {
	const response = await api.post('/users', payload)
	return response.data
}

export const updateUser = async (id, payload) => {
	const response = await api.put(`/users/${id}`, payload)
	return response.data
}

export const updateCurrentUser = async (payload) => {
	const response = await api.put('/api/portal/user/me', payload)
	return response.data
}

export const changePassword = async (currentPassword, newPassword) => {
	const response = await api.post('/api/portal/user/change-password', {
		currentPassword,
		newPassword
	})
	return response.data
}

export const deleteUser = async (id) => {
	await api.delete(`/users/${id}`)
}
