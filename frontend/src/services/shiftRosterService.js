import api from './api'
import { normalizeRole, ROLE_IDS } from '../utils/role'

const STORAGE_KEY = 'worksphere_shift_roster'

const SHIFT_TIME_BY_TYPE = {
  Morning: { startTime: '08:00', endTime: '16:00' },
  Evening: { startTime: '14:00', endTime: '22:00' },
  Night: { startTime: '22:00', endTime: '06:00' },
  Flexible: { startTime: '10:00', endTime: '18:00' }
}

function toIsoDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10)
  return parsed.toISOString().slice(0, 10)
}

function getLocalRoster() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function setLocalRoster(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

function normalizeRecord(record, index = 0) {
  const type = record.shiftType || record.shift || 'Morning'
  const timeWindow = SHIFT_TIME_BY_TYPE[type] || SHIFT_TIME_BY_TYPE.Morning

  return {
    id: record.id || record.shiftId || `shift-${Date.now()}-${index}`,
    employeeId: record.employeeId || record.userId || record.assigneeId || '',
    employeeName: record.employeeName || record.employee || record.assigneeName || record.name || 'Unassigned',
    employeeEmail: record.employeeEmail || record.email || '',
    department: record.department || record.departmentName || 'General',
    date: toIsoDate(record.date || record.shiftDate),
    shiftType: type,
    startTime: record.startTime || timeWindow.startTime,
    endTime: record.endTime || timeWindow.endTime,
    status: record.status || 'Scheduled',
    notes: record.notes || record.comment || '',
    createdByRole: record.createdByRole || record.createdBy || ''
  }
}

function getSeedRoster() {
  const baseDate = new Date()
  return [
    {
      id: 'seed-1',
      employeeId: 'EMP-101',
      employeeName: 'Ava Johnson',
      employeeEmail: 'ava.johnson@worksphere.local',
      department: 'Operations',
      date: new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 1).toISOString().slice(0, 10),
      shiftType: 'Morning',
      startTime: '08:00',
      endTime: '16:00',
      status: 'Scheduled',
      notes: 'Front desk coverage',
      createdByRole: 'ADMIN'
    },
    {
      id: 'seed-2',
      employeeId: 'EMP-205',
      employeeName: 'Liam Patel',
      employeeEmail: 'liam.patel@worksphere.local',
      department: 'Support',
      date: new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 1).toISOString().slice(0, 10),
      shiftType: 'Evening',
      startTime: '14:00',
      endTime: '22:00',
      status: 'Scheduled',
      notes: 'Client escalation desk',
      createdByRole: 'MANAGER'
    },
    {
      id: 'seed-3',
      employeeId: 'EMP-320',
      employeeName: 'Noah Smith',
      employeeEmail: 'noah.smith@worksphere.local',
      department: 'Logistics',
      date: new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 2).toISOString().slice(0, 10),
      shiftType: 'Night',
      startTime: '22:00',
      endTime: '06:00',
      status: 'Scheduled',
      notes: 'Inventory sync',
      createdByRole: 'ADMIN'
    }
  ]
}

function ensureLocalSeed() {
  const current = getLocalRoster()
  if (current.length > 0) return current
  const seeded = getSeedRoster()
  setLocalRoster(seeded)
  return seeded
}

function extractRecords(payload) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  if (Array.isArray(payload.data)) return payload.data
  if (Array.isArray(payload.content)) return payload.content
  if (Array.isArray(payload.items)) return payload.items
  return []
}

function isAxiosNotFound(error) {
  const status = error?.response?.status
  return status === 404 || status === 405 || status === 501
}

function roleEndpoints(role) {
  const normalized = normalizeRole(role)
  if (normalized === ROLE_IDS.ADMIN) {
    return ['/api/admin/shifts/roster', '/api/admin/shifts', '/api/portal/admin/shifts']
  }
  if (normalized === ROLE_IDS.MANAGER) {
    return ['/api/portal/manager/shifts/roster', '/api/portal/manager/shifts', '/api/manager/shifts']
  }
  return ['/api/portal/employee/shifts/roster', '/api/portal/employee/shifts', '/api/employee/shifts']
}

function matchesUser(record, user) {
  const userId = String(user?.id || user?.userId || '').toLowerCase()
  const userEmail = String(user?.email || '').toLowerCase()
  const recordId = String(record.employeeId || '').toLowerCase()
  const recordEmail = String(record.employeeEmail || '').toLowerCase()

  if (userId && recordId && userId === recordId) return true
  if (userEmail && recordEmail && userEmail === recordEmail) return true
  return false
}

function filterByRole(records, role, user) {
  const normalized = normalizeRole(role)
  if (normalized !== ROLE_IDS.EMPLOYEE) return records

  const mine = records.filter((record) => matchesUser(record, user))
  if (mine.length > 0) return mine

  if (!user?.id && !user?.email) return records.slice(0, 4)

  return [
    {
      id: `self-shift-${Date.now()}`,
      employeeId: user?.id || '',
      employeeName: user?.name || 'My Shift',
      employeeEmail: user?.email || '',
      department: user?.department || 'General',
      date: new Date().toISOString().slice(0, 10),
      shiftType: 'Flexible',
      startTime: '10:00',
      endTime: '18:00',
      status: 'Scheduled',
      notes: 'Assigned from personal roster view',
      createdByRole: 'SYSTEM'
    }
  ]
}

async function fetchFromApi(role) {
  const endpoints = [...roleEndpoints(role), '/api/shifts/roster', '/schedules']

  for (const endpoint of endpoints) {
    try {
      const response = await api.get(endpoint)
      const records = extractRecords(response?.data)
      if (!Array.isArray(records)) continue
      return records.map((record, index) => normalizeRecord(record, index))
    } catch (error) {
      if (isAxiosNotFound(error)) continue
      throw error
    }
  }

  return null
}

export async function getShiftRoster({ role, user }) {
  try {
    const fromApi = await fetchFromApi(role)
    if (fromApi && fromApi.length > 0) {
      setLocalRoster(fromApi)
      return filterByRole(fromApi, role, user)
    }
  } catch {
    // Fall back to local cache
  }

  const fallback = ensureLocalSeed().map((record, index) => normalizeRecord(record, index))
  return filterByRole(fallback, role, user)
}

export async function createShiftRosterEntry(payload, { role }) {
  const normalizedPayload = normalizeRecord(payload)
  const endpoints = [...roleEndpoints(role), '/api/shifts/roster', '/schedules']

  for (const endpoint of endpoints) {
    try {
      const response = await api.post(endpoint, normalizedPayload)
      return normalizeRecord(response?.data || normalizedPayload)
    } catch (error) {
      if (isAxiosNotFound(error)) continue
      break
    }
  }

  const current = ensureLocalSeed().map((entry, index) => normalizeRecord(entry, index))
  const created = { ...normalizedPayload, id: `local-${Date.now()}` }
  setLocalRoster([created, ...current])
  return created
}

export async function updateShiftRosterEntry(id, payload, { role }) {
  const endpoints = [...roleEndpoints(role), '/api/shifts/roster', '/schedules']

  for (const endpoint of endpoints) {
    try {
      const response = await api.put(`${endpoint}/${id}`, payload)
      return normalizeRecord(response?.data || { ...payload, id })
    } catch (error) {
      if (isAxiosNotFound(error)) continue
      break
    }
  }

  const current = ensureLocalSeed().map((entry, index) => normalizeRecord(entry, index))
  const updated = current.map((entry) => (String(entry.id) === String(id) ? normalizeRecord({ ...entry, ...payload, id }) : entry))
  setLocalRoster(updated)
  return updated.find((entry) => String(entry.id) === String(id))
}

export async function deleteShiftRosterEntry(id, { role }) {
  const endpoints = [...roleEndpoints(role), '/api/shifts/roster', '/schedules']

  for (const endpoint of endpoints) {
    try {
      await api.delete(`${endpoint}/${id}`)
      return { id }
    } catch (error) {
      if (isAxiosNotFound(error)) continue
      break
    }
  }

  const current = ensureLocalSeed().map((entry, index) => normalizeRecord(entry, index))
  const next = current.filter((entry) => String(entry.id) !== String(id))
  setLocalRoster(next)
  return { id }
}
