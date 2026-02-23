import api from './api'

export const getMyPerformance = async () => {
  try {
    const response = await api.get('/api/portal/performance/my-performance')
    return response.data
  } catch (error) {
    const status = error?.response?.status
    if (status === 404 || status === 405) {
      const fallback = await api.get('/portal/performance/my-performance')
      return fallback.data
    }
    throw error
  }
}

export const getPerformanceById = async (id) => {
  try {
    const response = await api.get(`/api/portal/performance/${id}`)
    return response.data
  } catch (error) {
    const status = error?.response?.status
    if (status === 404 || status === 405) {
      const fallback = await api.get(`/portal/performance/${id}`)
      return fallback.data
    }
    throw error
  }
}
