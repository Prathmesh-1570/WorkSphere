import api from './api'

// ============= TEAM MANAGEMENT =============

export const getManagerTeam = async () => {
  const response = await api.get('/api/portal/manager/team')
  return response.data
}

export const getManagerTeamMember = async (userId) => {
  const response = await api.get(`/api/portal/manager/team/${userId}`)
  return response.data
}

export const addManagerTeamMember = async (memberData) => {
  try {
    const response = await api.post('/api/portal/manager/team', memberData)
    return response.data
  } catch (error) {
    const status = error?.response?.status
    if (status === 404 || status === 405) {
      const fallback = await api.post('/api/manager/team', memberData)
      return fallback.data
    }
    throw error
  }
}

// ============= ATTENDANCE MANAGEMENT =============

export const getManagerAttendance = async (date = null) => {
  const params = date ? { date } : {}
  const response = await api.get('/api/portal/manager/attendance/team', { params })
  return response.data
}

export const getAttendanceSummary = async () => {
  const response = await api.get('/api/portal/manager/attendance/summary')
  return response.data
}

// ============= LEAVE MANAGEMENT =============

export const getManagerLeaves = async () => {
  const response = await api.get('/api/portal/manager/leave/all')
  return response.data
}

export const getPendingLeaves = async () => {
  const response = await api.get('/api/portal/manager/leave/pending')
  return response.data
}

export const approveLeave = async (leaveId, comment = '') => {
  const response = await api.put(`/api/portal/manager/leave/${leaveId}/approve`, { comment })
  return response.data
}

export const rejectLeave = async (leaveId, comment = '') => {
  const response = await api.put(`/api/portal/manager/leave/${leaveId}/reject`, { comment })
  return response.data
}

// ============= TASK MANAGEMENT =============

export const getManagerTasks = async () => {
  const response = await api.get('/api/portal/manager/tasks/team')
  return response.data
}

export const assignTask = async (taskData) => {
  const response = await api.post('/api/portal/manager/tasks/assign', taskData)
  return response.data
}

export const updateTask = async (taskId, updates) => {
  const response = await api.put(`/api/portal/manager/tasks/${taskId}`, updates)
  return response.data
}

// ============= PERFORMANCE MANAGEMENT =============

export const getManagerPerformance = async () => {
  const response = await api.get('/api/portal/manager/performance/team')
  return response.data
}

export const createPerformanceReview = async (reviewData) => {
  const response = await api.post('/api/portal/manager/performance/review', reviewData)
  return response.data
}

export const updatePerformanceReview = async (performanceId, updates) => {
  const response = await api.put(`/api/portal/manager/performance/${performanceId}`, updates)
  return response.data
}

// ============= PAYROLL OVERVIEW =============

export const getManagerPayroll = async (month = null) => {
  const params = month ? { month } : {}
  const response = await api.get('/api/portal/manager/payroll/team', { params })
  return response.data
}

// ============= ANNOUNCEMENTS =============

export const getManagerAnnouncements = async () => {
  const response = await api.get('/api/portal/manager/announcements')
  return response.data
}

export const createAnnouncement = async (announcementData) => {
  const response = await api.post('/api/portal/manager/announcements', announcementData)
  return response.data
}

// ============= MESSAGES =============

export const getManagerMessages = async () => {
  const response = await api.get('/api/portal/manager/messages')
  return response.data
}

export const sendMessage = async (messageData) => {
  const response = await api.post('/api/portal/manager/messages/send', messageData)
  return response.data
}

export const getTeamMembers = async () => {
  const response = await api.get('/api/portal/manager/team')
  return response.data
}

// ============= DOCUMENTS =============

export const getManagerDocuments = async () => {
  const response = await api.get('/api/portal/manager/documents')
  return response.data
}

// ============= REQUESTS =============

export const getManagerRequests = async () => {
  const response = await api.get('/api/portal/manager/requests')
  return response.data
}

export const forwardRequestToDepartment = async (requestId, departmentId) => {
  const response = await api.put(`/api/portal/manager/requests/${requestId}/forward`, { departmentId })
  return response.data
}

export const assignRequestToEmployee = async (requestId, payload) => {
  const response = await api.put(`/api/portal/manager/requests/${requestId}/assign`, payload)
  return response.data
}

export const getManagerDepartments = async () => {
  const response = await api.get('/api/portal/manager/departments')
  return response.data
}

export const approveRequest = async (requestId, comment = '') => {
  const response = await api.put(`/api/portal/manager/requests/${requestId}/approve`, { comment })
  return response.data
}

export const rejectRequest = async (requestId, comment = '') => {
  const response = await api.put(`/api/portal/manager/requests/${requestId}/reject`, { comment })
  return response.data
}

// ============= ANALYTICS & REPORTS =============

export const getAttendanceReport = async (startDate, endDate) => {
  const params = { startDate, endDate }
  const response = await api.get('/api/portal/manager/reports/attendance', { params })
  return response.data
}

export const getPerformanceReport = async () => {
  const response = await api.get('/api/portal/manager/reports/performance')
  return response.data
}

export const getTasksReport = async () => {
  const response = await api.get('/api/portal/manager/reports/tasks')
  return response.data
}

// ============= DASHBOARD STATS =============

export const getDashboardStats = async () => {
  const response = await api.get('/api/portal/manager/dashboard/stats')
  return response.data
}
