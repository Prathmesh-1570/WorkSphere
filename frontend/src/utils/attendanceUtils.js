function toDateKey(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    const text = String(value)
    return text.length >= 10 ? text.slice(0, 10) : new Date().toISOString().slice(0, 10)
  }
  return parsed.toISOString().slice(0, 10)
}

export function extractListPayload(payload) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  if (Array.isArray(payload.data)) return payload.data
  if (Array.isArray(payload.items)) return payload.items
  if (Array.isArray(payload.content)) return payload.content
  if (Array.isArray(payload.records)) return payload.records
  if (Array.isArray(payload.results)) return payload.results
  return []
}

function toLower(value) {
  return String(value || '').trim().toLowerCase()
}

function normalizeTime(value) {
  if (!value) return ''
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return ''
    if (/^\d{2}:\d{2}/.test(trimmed)) return trimmed.slice(0, 5)
    if (/^\d{1}:\d{2}/.test(trimmed)) return `0${trimmed.slice(0, 4)}`
    if (/^\d{1,2}:\d{2}/.test(trimmed)) {
      const [h, m] = trimmed.split(':')
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    }
    const parsed = new Date(trimmed)
    if (!Number.isNaN(parsed.getTime())) {
      return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`
    }
    return ''
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`
}

function toMinutes(dateKey, timeValue) {
  const normalizedTime = normalizeTime(timeValue)
  if (!normalizedTime) return null
  const parsed = new Date(`${dateKey}T${normalizedTime}:00`)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.getTime()
}

export function formatWorkHours(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '-'
  const hours = Math.floor(totalMinutes / 60)
  const minutes = Math.round(totalMinutes % 60)
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

export function calculateWorkHours({ date, checkIn, checkOut, breakMinutes = 0 }) {
  const dateKey = toDateKey(date)
  const start = toMinutes(dateKey, checkIn)
  const end = toMinutes(dateKey, checkOut)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '-'

  let elapsed = end - start
  if (elapsed < 0) elapsed += 24 * 60 * 60 * 1000
  const totalMinutes = Math.max(Math.floor(elapsed / (1000 * 60)) - Number(breakMinutes || 0), 0)
  return formatWorkHours(totalMinutes)
}

function matchShift(row, shiftRoster) {
  if (!Array.isArray(shiftRoster) || shiftRoster.length === 0) return null

  const date = toDateKey(row.date || row.attendanceDate || row.createdAt)
  const rowId = toLower(row.userId || row.employeeId || row.id)
  const rowEmail = toLower(row.email || row.employeeEmail)
  const rowName = toLower(row.name || row.employeeName || row.userName)

  return shiftRoster.find((shift) => {
    const sameDate = toDateKey(shift.date) === date
    if (!sameDate) return false

    const shiftId = toLower(shift.employeeId)
    const shiftEmail = toLower(shift.employeeEmail)
    const shiftName = toLower(shift.employeeName)

    if (rowId && shiftId && rowId === shiftId) return true
    if (rowEmail && shiftEmail && rowEmail === shiftEmail) return true
    if (rowName && shiftName && rowName === shiftName) return true
    return false
  }) || null
}

export function enhanceAttendanceRows(rows, { shiftRoster = [], breakMinutes = 0 } = {}) {
  if (!Array.isArray(rows)) return []

  return rows.map((row) => {
    const date = toDateKey(row.date || row.attendanceDate || row.createdAt)
    const shift = matchShift(row, shiftRoster)
    const checkIn = row.checkIn || row.checkInTime || ''
    const checkOut = row.checkOut || row.checkOutTime || ''

    const resolvedCheckIn = normalizeTime(checkIn)
    const resolvedCheckOut = normalizeTime(checkOut)
    const fallbackCheckIn = shift?.startTime || ''
    const fallbackCheckOut = shift?.endTime || ''

    const calculatedHours = calculateWorkHours({
      date,
      checkIn: resolvedCheckIn || fallbackCheckIn,
      checkOut: resolvedCheckOut || fallbackCheckOut,
      breakMinutes
    })

    return {
      ...row,
      date,
      checkIn: resolvedCheckIn || row.checkIn || row.checkInTime || '-',
      checkOut: resolvedCheckOut || row.checkOut || row.checkOutTime || '-',
      shiftType: shift?.shiftType || row.shiftType || '-',
      shiftWindow: shift ? `${shift.startTime} - ${shift.endTime}` : '-',
      workHours: row.workHours || row.hoursWorked || (calculatedHours !== '-' ? calculatedHours : '-')
    }
  })
}
