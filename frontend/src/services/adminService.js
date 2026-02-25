import { API_BASE_URL } from './api.js'

// =======================
// EMPLOYEE MANAGEMENT
// =======================
export async function getAdminEmployees(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/employees`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch employees')
  return response.json()
}

export async function createEmployee(companyId, employeeData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/employees`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(employeeData)
  })
  if (!response.ok) throw new Error('Failed to create employee')
  return response.json()
}

export async function updateEmployee(companyId, employeeId, updates) {
  const response = await fetch(`${API_BASE_URL}/api/admin/employees/${employeeId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(updates)
  })
  if (!response.ok) throw new Error('Failed to update employee')
  return response.json()
}

export async function deleteEmployee(companyId, employeeId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/employees/${employeeId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete employee')
  return response.json()
}

// =======================
// MANAGER MANAGEMENT
// =======================
export async function getAdminManagers(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/managers`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch managers')
  return response.json()
}

export async function createManager(companyId, managerData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/managers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(managerData)
  })
  if (!response.ok) throw new Error('Failed to create manager')
  return response.json()
}

export async function updateManager(companyId, managerId, updates) {
  const response = await fetch(`${API_BASE_URL}/api/admin/managers/${managerId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(updates)
  })
  if (!response.ok) throw new Error('Failed to update manager')
  return response.json()
}

export async function deleteManager(companyId, managerId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/managers/${managerId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete manager')
  return response.json()
}

export async function assignManagerTeam(companyId, managerId, teamMemberIds) {
  const response = await fetch(`${API_BASE_URL}/api/admin/managers/${managerId}/team`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify({ teamMemberIds })
  })
  if (!response.ok) throw new Error('Failed to assign manager team')
  return response.json()
}

// =======================
// DEPARTMENT MANAGEMENT
// =======================
export async function getAdminDepartments(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/departments`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch departments')
  return response.json()
}

export async function createDepartment(companyId, deptData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/departments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(deptData)
  })
  if (!response.ok) throw new Error('Failed to create department')
  return response.json()
}

export async function updateDepartment(companyId, departmentId, deptData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/departments/${departmentId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(deptData)
  })
  if (!response.ok) throw new Error('Failed to update department')
  return response.json()
}

export async function deleteDepartment(companyId, departmentId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/departments/${departmentId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete department')
  return response.json()
}

// =======================
// ATTENDANCE MANAGEMENT
// =======================
export async function getAttendancePolicies(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/attendance/policy`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch attendance policies')
  return response.json()
}

export async function updateAttendancePolicies(companyId, policyData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/attendance/policy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(policyData)
  })
  if (!response.ok) throw new Error('Failed to update attendance policies')
  return response.json()
}

export async function getAttendanceReport(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/attendance/report`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch attendance report')
  return response.json()
}

export async function getAttendanceLogs(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/attendance/logs`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch attendance logs')
  return response.json()
}

// =======================
// LEAVE MANAGEMENT
// =======================
export async function getLeavePolicies(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/leave/policy`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch leave policies')
  return response.json()
}

export async function updateLeavePolicies(companyId, policyData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/leave/policy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(policyData)
  })
  if (!response.ok) throw new Error('Failed to update leave policies')
  return response.json()
}

export async function approveLeave(companyId, leaveId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/leave/approve/${leaveId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify({ status: 'Approved' })
  })
  if (!response.ok) throw new Error('Failed to approve leave')
  return response.json()
}

// =======================
// PAYROLL MANAGEMENT
// =======================
export async function getPayrollSummary(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/payroll/summary`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch payroll summary')
  return response.json()
}

export async function generatePayroll(companyId, payrollData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/payroll/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(payrollData)
  })
  if (!response.ok) throw new Error('Failed to generate payroll')
  return response.json()
}

export async function getPayrollReport(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/payroll/report`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch payroll report')
  return response.json()
}

// =======================
// TASK MANAGEMENT
// =======================
export async function getAdminTasks(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/tasks`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch tasks')
  return response.json()
}

export async function createAdminTask(companyId, taskData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(taskData)
  })
  if (!response.ok) throw new Error('Failed to create task')
  return response.json()
}

// =======================
// REQUEST MANAGEMENT
// =======================
export async function getAdminRequests(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/requests`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch requests')
  return response.json()
}

export async function approveRequest(companyId, requestId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/requests/approve/${requestId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify({ status: 'Approved' })
  })
  if (!response.ok) throw new Error('Failed to approve request')
  return response.json()
}

// =======================
// DOCUMENT MANAGEMENT
// =======================
export async function getAdminDocuments(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/documents`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch documents')
  return response.json()
}

export async function uploadDocument(companyId, formData) {
  const payload = {
    name: formData.get('name') || formData.get('title') || 'Untitled Document',
    type: formData.get('type') || 'POLICY',
    employeeId: formData.get('assignedToEmployeeId') || null,
    source: formData.get('category') || 'UPLOAD',
    url: formData.get('fileUrl') || null
  }

  const response = await fetch(`${API_BASE_URL}/api/admin/documents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(payload)
  })
  if (!response.ok) throw new Error('Failed to upload document')
  return response.json()
}

// =======================
// PERFORMANCE MANAGEMENT
// =======================
export async function getPerformanceData(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/performance`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch performance data')
  return response.json()
}

// =======================
// ANNOUNCEMENT MANAGEMENT
// =======================
export async function getAnnouncements(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch announcements')
  return response.json()
}

export async function createAnnouncement(companyId, announcementData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(announcementData)
  })
  if (!response.ok) throw new Error('Failed to create announcement')
  return response.json()
}

export async function updateAnnouncement(companyId, announcementId, announcementData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/announcements/${announcementId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(announcementData)
  })
  if (!response.ok) throw new Error('Failed to update announcement')
  return response.json()
}

export async function deleteAnnouncement(companyId, announcementId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/announcements/${announcementId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete announcement')
  return response.json()
}

// =======================
// SUBSCRIPTION MANAGEMENT
// =======================
export async function getSubscriptionPlan(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/subscription`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch subscription plan')
  return response.json()
}

export async function updateSubscription(companyId, subscriptionData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/subscription/update`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(subscriptionData)
  })
  if (!response.ok) throw new Error('Failed to update subscription')
  return response.json()
}

// =======================
// ROLE & PERMISSION MANAGEMENT
// =======================
export async function getAdminRoles(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/roles`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch roles')
  return response.json()
}

export async function createRole(companyId, roleData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/roles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(roleData)
  })
  if (!response.ok) throw new Error('Failed to create role')
  return response.json()
}

export async function updateRole(companyId, roleId, roleData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/roles/${roleId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(roleData)
  })
  if (!response.ok) throw new Error('Failed to update role')
  return response.json()
}

export async function deleteRole(companyId, roleId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/roles/${roleId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete role')
  return response.json()
}

// =======================
// COMPANY SETTINGS
// =======================
export async function getCompanySettings(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/company-settings`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch company settings')
  return response.json()
}

export async function updateCompanySettings(companyId, settingsData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/company-settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(settingsData)
  })
  if (!response.ok) throw new Error('Failed to update company settings')
  return response.json()
}

// =======================
// REPORTS
// =======================
export async function getAdminReports(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/reports`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch reports')
  return response.json()
}
// =======================
// MESSAGES
// =======================
export async function getAdminMessages() {
  const response = await fetch(`${API_BASE_URL}/api/admin/messages`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to fetch messages')
  return response.json()
}

export async function sendAdminMessage(messageData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/messages/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(messageData)
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to send message')
  }
  return response.json()
}

export async function getRecipientsList() {
  // Fetch all users list to provide to admin for recipient selection
  const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) {
    console.error('Failed to fetch recipients list')
    return []
  }
  const data = await response.json()
  const users = Array.isArray(data) ? data : []
  return users
    .filter(user => user.role && (user.role.toUpperCase() === 'MANAGER' || user.role.toUpperCase() === 'EMPLOYEE'))
    .map(user => ({
      id: user.id,
      name: user.name || user.email || 'Unknown',
      role: user.role,
      email: user.email
    }))
}