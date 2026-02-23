import api from './api'

export const loginRequest = async (payload) => {
	return api.post('/api/auth/login', payload)
}

export const registerRequest = async (payload) => {
	return api.post('/api/auth/register', payload)
}
