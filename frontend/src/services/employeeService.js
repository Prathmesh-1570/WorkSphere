import api from './api'

// ============= PERFORMANCE =============

export const getMyPerformance = async () => {
  const response = await api.get('/api/portal/performance/my-performance')
  return response.data
}

export const submitPerformanceReview = async (reviewData) => {
  const response = await api.post('/api/portal/performance/submit-review', reviewData)
  return response.data
}

// ============= ANNOUNCEMENTS =============

export const getEmployeeAnnouncements = async () => {
  const response = await api.get('/api/announcements')
  return response.data
}

// ============= MESSAGES =============

export const getEmployeeMessages = async () => {
  const response = await api.get('/api/portal/employee/messages')
  return response.data
}

export const sendEmployeeMessage = async (messageData) => {
  const response = await api.post('/api/portal/employee/messages/send', messageData)
  return response.data
}

// ============= REQUESTS =============

export const getMyRequests = async () => {
  const response = await api.get('/api/portal/employee/requests')
  return response.data
}

export const submitRequest = async (requestData) => {
  const response = await api.post('/api/portal/employee/requests', requestData)
  return response.data
}

export const getRequestStatus = async (requestId) => {
  const response = await api.get(`/api/portal/employee/requests/${requestId}`)
  return response.data
}

// ============= LEAVE MANAGEMENT =============

export const getMyLeaves = async () => {
  const response = await api.get('/api/portal/employee/leaves')
  return response.data
}

export const applyLeave = async (leaveData) => {
  const response = await api.post('/api/portal/employee/leaves/apply', leaveData)
  return response.data
}

// ============= TASKS =============

export const getMyTasks = async () => {
  const response = await api.get('/api/portal/employee/tasks')
  return response.data
}

export const updateTask = async (taskId, updates) => {
  const response = await api.put(`/api/portal/employee/tasks/${taskId}`, updates)
  return response.data
}

// ============= ATTENDANCE =============

export const getMyAttendance = async () => {
  const response = await api.get('/api/portal/employee/attendance')
  return response.data
}

export const checkIn = async () => {
  const response = await api.post('/api/portal/employee/attendance/check-in')
  return response.data
}

export const checkOut = async () => {
  const response = await api.post('/api/portal/employee/attendance/check-out')
  return response.data
}

// ============= PAYROLL =============

export const getMyPayroll = async () => {
  const response = await api.get('/api/portal/employee/payroll')
  return response.data
}

// ============= PROFILE =============

export const getCurrentUser = async () => {
  const response = await api.get('/api/portal/employee/profile')
  return response.data
}

export const updateCurrentUser = async (updates) => {
  const response = await api.put('/api/portal/employee/profile', updates)
  return response.data
}

export const changePassword = async (passwordData) => {
  const response = await api.put('/api/portal/employee/password', passwordData)
  return response.data
}

// ============= DOCUMENTS =============

export const getMyDocuments = async () => {
  const response = await api.get('/api/portal/employee/documents')
  return response.data
}

export const uploadDocument = async (file, documentData) => {
  const formData = new FormData()
  formData.append('file', file)
  Object.keys(documentData).forEach(key => {
    formData.append(key, documentData[key])
  })
  const response = await api.post('/api/portal/employee/documents', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}
