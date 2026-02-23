import api from './api'

export const getEmployeeAnnouncements = async () => {
  const response = await api.get('/api/announcements')
  return response.data
}
