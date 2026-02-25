import { API_BASE_URL } from './api.js'

function getToken() {
  return localStorage.getItem('worksphere_token') || sessionStorage.getItem('worksphere_session_token')
}

// Get all holidays
export async function getHolidays(companyId) {
  const response = await fetch(`${API_BASE_URL}/api/holidays`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId
    }
  })
  if (!response.ok) throw new Error('Failed to fetch holidays')
  return response.json()
}

// Create holiday (Admin only)
export async function createHoliday(companyId, holidayData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/holidays`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(holidayData)
  })
  if (!response.ok) throw new Error('Failed to create holiday')
  return response.json()
}

// Update holiday (Admin only)
export async function updateHoliday(companyId, holidayId, holidayData) {
  const response = await fetch(`${API_BASE_URL}/api/admin/holidays/${holidayId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    },
    body: JSON.stringify(holidayData)
  })
  if (!response.ok) throw new Error('Failed to update holiday')
  return response.json()
}

// Delete holiday (Admin only)
export async function deleteHoliday(companyId, holidayId) {
  const response = await fetch(`${API_BASE_URL}/api/admin/holidays/${holidayId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'X-Company-Id': companyId,
      'X-Role': 'ADMIN'
    }
  })
  if (!response.ok) throw new Error('Failed to delete holiday')
  return response.json()
}
