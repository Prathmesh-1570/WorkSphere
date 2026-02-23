import api from './api'

export const getMyPayrolls = async () => {
  try {
    const response = await api.get('/api/portal/payroll/my-payrolls')
    return response.data
  } catch (error) {
    const status = error?.response?.status
    if (status === 404 || status === 405) {
      const fallback = await api.get('/portal/payroll/my-payrolls')
      return fallback.data
    }
    throw error
  }
}

export const getPayrollById = async (id) => {
  try {
    const response = await api.get(`/api/portal/payroll/${id}`)
    return response.data
  } catch (error) {
    const status = error?.response?.status
    if (status === 404 || status === 405) {
      const fallback = await api.get(`/portal/payroll/${id}`)
      return fallback.data
    }
    throw error
  }
}
