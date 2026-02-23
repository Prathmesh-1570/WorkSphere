import api from './api'

export const checkIn = async () => {
  const response = await api.post('/api/portal/attendance/check-in')
  return response.data
}

export const checkOut = async () => {
  const response = await api.post('/api/portal/attendance/check-out')
  return response.data
}

export const getMyAttendance = async () => {
  const response = await api.get('/api/portal/attendance/my-attendance')
  return response.data
}

export const getTodayAttendance = async () => {
  const response = await api.get('/api/portal/attendance/today')
  return response.data
}

// Admin/Manager endpoints
export const getAllAttendances = async () => {
  const response = await api.get('/attendances')
  return response.data
}

export const getAttendancesByUserId = async (userId) => {
  const response = await api.get(`/attendances/user/${userId}`)
  return response.data
}
