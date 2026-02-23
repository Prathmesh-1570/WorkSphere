import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('worksphere_token') || sessionStorage.getItem('worksphere_session_token')
    const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
    let authUser = null

    if (authRaw) {
      try {
        authUser = JSON.parse(authRaw)?.user || null
      } catch {
        authUser = null
      }
    }

    const userId =
      localStorage.getItem('worksphere_user_id') ||
      sessionStorage.getItem('worksphere_user_id') ||
      authUser?.id ||
      null
    const role = authUser?.role || null
    const companyId =
      authUser?.companyId ||
      localStorage.getItem('worksphere_company_id') ||
      sessionStorage.getItem('worksphere_company_id') ||
      null

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (userId) {
      config.headers['X-User-Id'] = userId
    }
    if (role) {
      config.headers['X-Role'] = String(role).toUpperCase()
    }
    if (companyId) {
      config.headers['X-Company-Id'] = companyId
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.config.url} - Status: ${response.status}`)
    return response
  },
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error(`API Error: ${error.response.status} - ${error.config.url}`, error.response.data)
      
      if (error.response.status === 401) {
        console.error('Unauthorized - Token may be invalid or expired')
        // Could trigger logout here
      } else if (error.response.status === 403) {
        console.error('Forbidden - Insufficient permissions')
      } else if (error.response.status === 404) {
        console.error('Not found - Resource does not exist')
      }
    } else if (error.request) {
      // Request made but no response
      console.error('No response from server. Is the backend running?', error.request)
      error.message = 'Cannot connect to server. Please ensure the backend is running on http://localhost:8080'
    } else {
      // Error setting up request
      console.error('Request setup error:', error.message)
    }
    return Promise.reject(error)
  }
)

export { API_BASE_URL }

export const assignmentsApi = {
  getAssignments: (params) => api.get('/assignments', { params }),
  createAssignment: (payload) => api.post('/assignments', payload),
  updateAssignment: (id, payload) => api.put(`/assignments/${id}`, payload),
  deleteAssignment: (id) => api.delete(`/assignments/${id}`)
}

export default api
