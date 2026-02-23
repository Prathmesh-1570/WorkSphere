import api from './api'

export const applyLeave = async (leaveData) => {
  const response = await api.post('/api/portal/leave/apply', leaveData)
  return response.data
}

export const getMyLeaves = async () => {
  const response = await api.get('/api/portal/leave/my-leaves')
  return response.data
}

export const cancelLeave = async (id) => {
  const response = await api.delete(`/api/portal/leave/${id}`)
  return response.data
}

// Admin/Manager endpoints
export const getAllLeaves = async () => {
  const response = await api.get('/leaves')
  return response.data
}

export const getLeavesByUserId = async (userId) => {
  const response = await api.get(`/leaves/user/${userId}`)
  return response.data
}

export const approveLeave = async (id) => {
  const response = await api.put(`/leaves/${id}/approve`)
  return response.data
}

export const rejectLeave = async (id) => {
  const response = await api.put(`/leaves/${id}/reject`)
  return response.data
}
