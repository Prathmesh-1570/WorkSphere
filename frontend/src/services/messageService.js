import { API_BASE_URL } from './api.js'

function getToken() {
  return localStorage.getItem('worksphere_token') || sessionStorage.getItem('worksphere_session_token')
}

function getAuthContext() {
  const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
  const authParsed = authRaw ? JSON.parse(authRaw) : null
  return {
    companyId: authParsed?.user?.companyId || 'default-company',
    userId: authParsed?.user?.id,
    role: authParsed?.user?.role
  }
}

// ============= ADMIN MESSAGES =============

export async function getAdminMessages(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/messages`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch messages')
  return response.json()
}

export async function sendAdminMessage(companyId, messageData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/messages/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(messageData)
  })
  if (!response.ok) throw new Error('Failed to send message')
  return response.json()
}

export async function deleteAdminMessage(companyId, messageId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/messages/${messageId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete message')
  return response.json()
}

export async function getAdminRecipients(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/recipients`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch recipients')
  return response.json()
}

// ============= MANAGER MESSAGES =============

export async function getManagerMessages() {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/manager/messages`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'MANAGER'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch messages')
  return response.json()
}

export async function sendManagerMessage(messageData) {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/manager/messages/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'MANAGER'
    },
    body: JSON.stringify(messageData)
  })
  if (!response.ok) throw new Error('Failed to send message')
  return response.json()
}

export async function deleteManagerMessage(messageId) {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/manager/messages/${messageId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'MANAGER'
    }
  })
  if (!response.ok) throw new Error('Failed to delete message')
  return response.json()
}

export async function getManagerRecipients() {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/manager/team`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'MANAGER'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch team members')
  return response.json()
}

// ============= EMPLOYEE MESSAGES =============

export async function getEmployeeMessages() {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/employee/messages`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'EMPLOYEE'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch messages')
  return response.json()
}

export async function sendEmployeeMessage(messageData) {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/employee/messages/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'EMPLOYEE'
    },
    body: JSON.stringify(messageData)
  })
  if (!response.ok) throw new Error('Failed to send message')
  return response.json()
}

export async function deleteEmployeeMessage(messageId) {
  const { companyId } = getAuthContext()
  const response = await fetch(`${API_BASE_URL}/api/portal/employee/messages/${messageId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'EMPLOYEE'
    }
  })
  if (!response.ok) throw new Error('Failed to delete message')
  return response.json()
}
