import api from './api'

export const getDepartments = async (params) => {
  const response = await api.get('/admin/departments', { params })
  return response.data
}

export const createDepartment = async (payload) => {
  const response = await api.post('/admin/departments', payload)
  return response.data
}

export const updateDepartment = async (id, payload) => {
  const response = await api.put(`/admin/departments/${id}`, payload)
  return response.data
}

export const deleteDepartment = async (id) => {
  const response = await api.delete(`/admin/departments/${id}`)
  return response.data
}
