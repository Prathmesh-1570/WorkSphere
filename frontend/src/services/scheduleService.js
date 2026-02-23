import api from './api'

export const getSchedules = async (params) => {
  const response = await api.get('/schedules', { params })
  return response.data
}

export const createSchedule = async (payload) => {
  const response = await api.post('/schedules', payload)
  return response.data
}

export const updateSchedule = async (id, payload) => {
  const response = await api.put(`/schedules/${id}`, payload)
  return response.data
}

export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedules/${id}`)
  return response.data
}
