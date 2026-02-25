import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
  dashboardTrend,
  departmentPerformance,
  recentActivity,
  workloadSeries
} from '../services/mockData'
import { createAssignment, getAssignments, updateAssignment } from '../services/assignmentService'
import {
  createDepartment,
  deleteDepartment as removeDepartment,
  getDepartments,
  updateDepartment
} from '../services/departmentService'
import { createRoleNotification, getNotifications, markNotificationAsRead } from '../services/notificationService'
import { createRequest, deleteRequest as removeRequest, getRequests, updateRequest as patchRequest } from '../services/requestService'
import { createSchedule, deleteSchedule as removeSchedule, getSchedules, updateSchedule } from '../services/scheduleService'
import { createUser, deleteUser as removeUser, getUsers, updateUser as patchUser } from '../services/userService'
import { normalizeRole, ROLE_IDS } from '../utils/role'

const AppContext = createContext(null)

const STORAGE_KEY = 'worksphere_app_state'
const THEME_KEY = 'worksphere_theme'

const initialState = {
  employees: [],
  departments: [],
  requests: [],
  assignments: [],
  schedules: [],
  notifications: [],
  activity: recentActivity
}

const readAuthUser = () => {
  const raw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
  if (!raw) return null
  try {
    return JSON.parse(raw)?.user || null
  } catch {
    return null
  }
}

const loadState = () => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return initialState
  }

  try {
    return { ...initialState, ...JSON.parse(raw) }
  } catch {
    return initialState
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [loadingEmployees, setLoadingEmployees] = useState(false)
  const [loadingDepartments, setLoadingDepartments] = useState(false)
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  const [loadingSchedules, setLoadingSchedules] = useState(false)
  const [loadingNotifications, setLoadingNotifications] = useState(false)

  const getCurrentScope = useCallback(() => {
    const user = readAuthUser()
    return {
      user,
      userId: user?.id != null ? String(user.id) : '',
      role: normalizeRole(user?.role)
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    const scope = getCurrentScope()
    try {
      setLoadingNotifications(true)
      const response = await getNotifications({ role: scope.role, userId: scope.userId })
      const rows = response?.data || response || []
      const normalized = rows.map((item) => ({
        id: item.id,
        message: item.message || '',
        type: item.type || 'Info',
        date: item.createdAt || item.date || '',
        read: Boolean(item.read)
      }))
      setState((prev) => ({ ...prev, notifications: normalized }))
    } catch {
      // keep existing state if API fails
    } finally {
      setLoadingNotifications(false)
    }
  }, [getCurrentScope])

  const publishNotification = useCallback(
    async ({ message, type = 'Info', recipientRoles = [], recipientUserIds = [] }) => {
      const scope = getCurrentScope()
      await createRoleNotification({
        message,
        type,
        recipientRoles,
        recipientUserIds,
        createdByUserId: scope.userId,
        createdByRole: scope.role,
        date: new Date().toISOString()
      })
      await loadNotifications()
    },
    [getCurrentScope, loadNotifications]
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoadingRequests(true)
        const response = await getRequests()
        const rows = response?.data || []
        setState((prev) => ({ ...prev, requests: rows }))
      } catch {
        // keep existing state if API fails
      } finally {
        setLoadingRequests(false)
      }
    }

    loadRequests()
  }, [])

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoadingEmployees(true)
        const response = await getUsers()
        const rows = response?.data || []
        const normalized = rows.map((item) => ({
          id: item.id,
          employeeId: item.employeeId || item.id,
          name: item.name,
          email: item.email,
          phone: item.phone || '',
          role: item.roleId || 'EMPLOYEE',
          department: item.departmentId || '',
          status: item.status || 'ACTIVE'
        }))
        setState((prev) => ({ ...prev, employees: normalized }))
      } catch {
        // keep existing state if API fails
      } finally {
        setLoadingEmployees(false)
      }
    }

    loadEmployees()
  }, [])

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        setLoadingDepartments(true)
        const rows = await getDepartments()
        const normalized = (rows || []).map((item) => ({
          id: item.id,
          name: item.name || '',
          manager: item.managerId || '',
          description: item.description || ''
        }))
        setState((prev) => ({ ...prev, departments: normalized }))
      } catch {
        // keep existing state if API fails
      } finally {
        setLoadingDepartments(false)
      }
    }

    loadDepartments()
  }, [])

  useEffect(() => {
    const loadAssignments = async () => {
      try {
        setLoadingAssignments(true)
        const response = await getAssignments()
        const rows = response?.data || []
        const normalized = rows.map((item) => ({
          id: item.id,
          requestId: item.requestId || '',
          employee: item.employee || item.employeeId || '',
          assignedBy: item.assignedBy || '',
          assignmentDate: item.assignmentDate || (item.assignedAt ? new Date(item.assignedAt).toISOString().slice(0, 10) : ''),
          status: item.status || 'ASSIGNED'
        }))
        setState((prev) => ({ ...prev, assignments: normalized }))
      } catch {
        // keep existing state if API fails
      } finally {
        setLoadingAssignments(false)
      }
    }

    loadAssignments()
  }, [])

  useEffect(() => {
    const loadSchedules = async () => {
      try {
        setLoadingSchedules(true)
        const rows = await getSchedules()
        const normalized = (rows || []).map((item) => ({
          id: item.id,
          employee: item.employee || '',
          department: item.department || '',
          shift: item.shift || 'Morning',
          date: item.date || '',
          workload: item.workload ?? 50
        }))
        setState((prev) => ({ ...prev, schedules: normalized }))
      } catch {
        // keep existing state if API fails
      } finally {
        setLoadingSchedules(false)
      }
    }

    loadSchedules()
  }, [])

  useEffect(() => {
    loadNotifications()
    const intervalId = setInterval(() => {
      loadNotifications()
    }, 20000)

    return () => clearInterval(intervalId)
  }, [loadNotifications])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const actions = {
    upsertEmployee: async (payload) => {
      const apiPayload = {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        roleId: payload.role,
        departmentId: payload.department,
        status: payload.status,
        password: payload.password
      }

      if (payload.id) {
        const response = await patchUser(payload.id, apiPayload)
        const updated = response?.data || apiPayload
        const normalized = {
          id: updated.id || payload.id,
          employeeId: updated.employeeId || updated.id || payload.employeeId || payload.id,
          name: updated.name || payload.name,
          email: updated.email || payload.email,
          phone: updated.phone || payload.phone,
          role: updated.roleId || payload.role,
          department: updated.departmentId || payload.department,
          status: updated.status || payload.status
        }
        setState((prev) => ({
          ...prev,
          employees: prev.employees.map((item) => (String(item.id) === String(normalized.id) ? { ...item, ...normalized } : item))
        }))
        await publishNotification({
          message: `Employee ${normalized.name} profile updated.`,
          type: 'Info',
          recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
        })
        return normalized
      }

      const response = await createUser(apiPayload)
      const created = response?.data || apiPayload
      const normalized = {
        id: created.id,
        employeeId: created.employeeId || created.id,
        name: created.name || payload.name,
        email: created.email || payload.email,
        phone: created.phone || payload.phone,
        role: created.roleId || payload.role,
        department: created.departmentId || payload.department,
        status: created.status || payload.status
      }
      setState((prev) => ({
        ...prev,
        employees: [normalized, ...prev.employees]
      }))
      await publishNotification({
        message: `New employee ${normalized.name} added to ${normalized.department || 'the organization'}.`,
        type: 'Success',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER],
        recipientUserIds: normalized.id ? [normalized.id] : []
      })
      return normalized
    },
    deleteEmployee: async (id) => {
      await removeUser(id)
      const target = state.employees.find((item) => String(item.id) === String(id))
      setState((prev) => ({
        ...prev,
        employees: prev.employees.filter((item) => String(item.id) !== String(id))
      }))
      await publishNotification({
        message: `Employee ${target?.name || id} was removed.`,
        type: 'Warning',
        recipientRoles: [ROLE_IDS.ADMIN]
      })
    },
    upsertDepartment: async (payload) => {
      const apiPayload = {
        name: payload.name,
        managerId: payload.manager,
        description: payload.description
      }

      if (payload.id) {
        const updated = await updateDepartment(payload.id, apiPayload)
        const normalized = {
          id: updated.id || payload.id,
          name: updated.name || payload.name,
          manager: updated.managerId || payload.manager,
          description: updated.description || payload.description
        }
        setState((prev) => ({
          ...prev,
          departments: prev.departments.map((item) => (String(item.id) === String(normalized.id) ? { ...item, ...normalized } : item))
        }))
        await publishNotification({
          message: `Department ${normalized.name} updated.`,
          type: 'Info',
          recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
        })
        return normalized
      }

      const created = await createDepartment(apiPayload)
      const normalized = {
        id: created.id,
        name: created.name || payload.name,
        manager: created.managerId || payload.manager,
        description: created.description || payload.description
      }
      setState((prev) => ({
        ...prev,
        departments: [normalized, ...prev.departments]
      }))
      await publishNotification({
        message: `New department ${normalized.name} created.`,
        type: 'Success',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
      })
      return normalized
    },
    deleteDepartment: async (id) => {
      await removeDepartment(id)
      const target = state.departments.find((item) => String(item.id) === String(id))
      setState((prev) => ({ ...prev, departments: prev.departments.filter((item) => String(item.id) !== String(id)) }))
      await publishNotification({
        message: `Department ${target?.name || id} deleted.`,
        type: 'Warning',
        recipientRoles: [ROLE_IDS.ADMIN]
      })
    },
    upsertRequest: async (payload) => {
      if (payload.id) {
        const response = await patchRequest(payload.id, payload)
        const updated = response?.data || payload
        setState((prev) => ({
          ...prev,
          requests: prev.requests.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
        }))
        await publishNotification({
          message: `Request ${updated.title || updated.id || ''} updated with status ${updated.status || 'OPEN'}.`,
          type: 'Info',
          recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER, ROLE_IDS.EMPLOYEE]
        })
        return updated
      }

      const response = await createRequest(payload)
      const created = response?.data || payload
      setState((prev) => ({
        ...prev,
        requests: [created, ...prev.requests]
      }))
      await publishNotification({
        message: `New request submitted: ${created.title || 'Untitled request'}.`,
        type: 'Info',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
      })
      return created
    },
    deleteRequest: async (id) => {
      await removeRequest(id)
      setState((prev) => ({
        ...prev,
        requests: prev.requests.filter((item) => item.id !== id)
      }))
      await publishNotification({
        message: `Request ${id} deleted.`,
        type: 'Warning',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
      })
    },
    upsertAssignment: async (payload) => {
      const apiPayload = {
        requestId: payload.requestId,
        employeeId: payload.employee,
        assignedBy: payload.assignedBy,
        status: payload.status,
        assignmentDate: payload.assignmentDate
      }

      if (payload.id) {
        const response = await updateAssignment(payload.id, apiPayload)
        const updated = response?.data || { ...payload }
        const normalized = {
          id: updated.id || payload.id,
          requestId: updated.requestId || payload.requestId,
          employee: updated.employee || updated.employeeId || payload.employee,
          assignedBy: updated.assignedBy || payload.assignedBy,
          assignmentDate: updated.assignmentDate || payload.assignmentDate,
          status: updated.status || payload.status
        }
        setState((prev) => ({
          ...prev,
          assignments: prev.assignments.map((item) => (String(item.id) === String(normalized.id) ? { ...item, ...normalized } : item))
        }))
        await publishNotification({
          message: `Assignment ${normalized.id} updated to ${normalized.status}.`,
          type: 'Info',
          recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER, ROLE_IDS.EMPLOYEE]
        })
        return normalized
      }

      const response = await createAssignment(apiPayload)
      const created = response?.data || apiPayload
      const normalized = {
        id: created.id,
        requestId: created.requestId || payload.requestId,
        employee: created.employee || created.employeeId || payload.employee,
        assignedBy: created.assignedBy || payload.assignedBy,
        assignmentDate: created.assignmentDate || payload.assignmentDate,
        status: created.status || payload.status
      }
      setState((prev) => ({
        ...prev,
        assignments: [normalized, ...prev.assignments]
      }))
      await publishNotification({
        message: `New assignment created for ${normalized.employee || 'employee'}.`,
        type: 'Success',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER, ROLE_IDS.EMPLOYEE]
      })
      return normalized
    },
    upsertSchedule: async (payload) => {
      const apiPayload = {
        employee: payload.employee,
        department: payload.department,
        shift: payload.shift,
        date: payload.date,
        workload: payload.workload
      }

      if (payload.id) {
        const updated = await updateSchedule(payload.id, apiPayload)
        const normalized = {
          id: updated.id || payload.id,
          employee: updated.employee || payload.employee,
          department: updated.department || payload.department,
          shift: updated.shift || payload.shift,
          date: updated.date || payload.date,
          workload: updated.workload ?? payload.workload
        }
        setState((prev) => ({
          ...prev,
          schedules: prev.schedules.map((item) => (String(item.id) === String(normalized.id) ? { ...item, ...normalized } : item))
        }))
        await publishNotification({
          message: `Schedule updated for ${normalized.employee || 'employee'} on ${normalized.date || 'selected date'}.`,
          type: 'Info',
          recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER, ROLE_IDS.EMPLOYEE]
        })
        return normalized
      }

      const created = await createSchedule(apiPayload)
      const normalized = {
        id: created.id,
        employee: created.employee || payload.employee,
        department: created.department || payload.department,
        shift: created.shift || payload.shift,
        date: created.date || payload.date,
        workload: created.workload ?? payload.workload
      }
      setState((prev) => ({
        ...prev,
        schedules: [normalized, ...prev.schedules]
      }))
      await publishNotification({
        message: `New ${normalized.shift} shift scheduled for ${normalized.employee || 'employee'} on ${normalized.date || ''}.`,
        type: 'Success',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER, ROLE_IDS.EMPLOYEE]
      })
      return normalized
    },
    deleteSchedule: async (id) => {
      await removeSchedule(id)
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((item) => String(item.id) !== String(id))
      }))
      await publishNotification({
        message: `Schedule ${id} removed.`,
        type: 'Warning',
        recipientRoles: [ROLE_IDS.ADMIN, ROLE_IDS.MANAGER]
      })
    },
    markNotificationRead: async (id) => {
      const scope = getCurrentScope()
      await markNotificationAsRead(id, { userId: scope.userId })
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) => (String(item.id) === String(id) ? { ...item, read: true } : item))
      }))
    },
    refreshNotifications: loadNotifications,
    pushNotification: publishNotification
  }

  const dashboard = useMemo(() => {
    const activeTasks = state.requests.filter((item) => item.status !== 'COMPLETED').length
    const completedTasks = state.requests.filter((item) => item.status === 'COMPLETED').length
    const productivity = state.requests.length
      ? Math.round((completedTasks / state.requests.length) * 100)
      : 0

    return {
      kpi: {
        employees: state.employees.length,
        activeTasks,
        completedTasks,
        productivity
      },
      trend: dashboardTrend,
      workload: workloadSeries,
      departmentPerformance,
      activity: state.activity
    }
  }, [state])

  const value = useMemo(
    () => ({
      ...state,
      ...actions,
      dashboard,
      theme,
      loadingRequests,
      loadingEmployees,
      loadingDepartments,
      loadingAssignments,
      loadingSchedules,
      loadingNotifications,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
    }),
    [state, dashboard, theme, loadingRequests, loadingEmployees, loadingDepartments, loadingAssignments, loadingSchedules, loadingNotifications]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export default AppContext
