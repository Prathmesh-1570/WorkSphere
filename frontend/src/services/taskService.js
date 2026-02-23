import api from './api'

export const getMyTasks = async () => {
  const response = await api.get('/api/tasks/my-tasks')
  return response.data
}

export const updateTaskStatus = async (id, status, comments = '') => {
  const response = await api.put(`/api/tasks/update-status/${id}`, { status, comments })
  return response.data
}
