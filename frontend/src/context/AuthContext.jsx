import { createContext, useMemo, useState } from 'react'
import { loginRequest } from '../services/authService'
import { normalizePlan } from '../utils/plan'

const AuthContext = createContext(null)

const STORAGE_KEY = 'worksphere_auth_data'
const TOKEN_KEY = 'worksphere_token'
const LEGACY_TOKEN_KEY = 'token'
const SESSION_STORAGE_KEY = 'worksphere_auth_session'
const SESSION_TOKEN_KEY = 'worksphere_session_token'
const SELECTED_PLAN_KEY = 'worksphere_selected_plan'
const AUTH_USERS_KEY = 'worksphere_auth_users'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY)
    const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(SESSION_TOKEN_KEY)
    if (!raw || !token) {
      return {
        isAuthenticated: false,
        user: null,
        token: null,
        role: null,
        subscriptionPlan: null,
        onboardingCompleted: false
      }
    }

    try {
      const parsed = JSON.parse(raw)
      return {
        isAuthenticated: true,
        user: parsed.user || null,
        token,
        role: parsed?.user?.role || null,
        subscriptionPlan: normalizePlan(parsed?.user?.plan || localStorage.getItem(SELECTED_PLAN_KEY) || 'all-in-one'),
        onboardingCompleted: Boolean(parsed?.user?.onboardingCompleted)
      }
    } catch {
      return {
        isAuthenticated: false,
        user: null,
        token: null,
        role: null,
        subscriptionPlan: null,
        onboardingCompleted: false
      }
    }
  })

  const [loading, setLoading] = useState(false)

  const persistAuth = ({ user, token, rememberMe }) => {
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(LEGACY_TOKEN_KEY, token)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }))
      localStorage.setItem(SELECTED_PLAN_KEY, user.plan || 'all-in-one')
      localStorage.setItem('worksphere_user_id', user.id)
      sessionStorage.removeItem(SESSION_TOKEN_KEY)
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
      sessionStorage.removeItem(LEGACY_TOKEN_KEY)
      sessionStorage.removeItem('worksphere_user_id')
    } else {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token)
      sessionStorage.setItem(LEGACY_TOKEN_KEY, token)
      localStorage.setItem(LEGACY_TOKEN_KEY, token)
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ user }))
      sessionStorage.setItem('worksphere_user_id', user.id)
      localStorage.setItem(SELECTED_PLAN_KEY, user.plan || 'all-in-one')
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(LEGACY_TOKEN_KEY)
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem('worksphere_user_id')
    }
  }

  const login = async ({ email, password, rememberMe }) => {
    try {
      setLoading(true)
      const response = await loginRequest({ email, password })
      const payload = response?.data || {}

      const token = payload.token || payload.accessToken || payload.jwt || null
      const preferredPlan =
        payload?.user?.plan ||
        payload?.plan ||
        sessionStorage.getItem('selectedPlan') ||
        localStorage.getItem(SELECTED_PLAN_KEY) ||
        'all-in-one'

      const user = payload.user || {
        name: payload.name || email,
        email,
        role: payload.role || 'Employee',
        plan: preferredPlan
      }

      if (!token) {
        throw new Error('Invalid authentication response: missing token.')
      }

      const userWithPlan = { ...user, plan: user.plan || preferredPlan }

      const next = {
        isAuthenticated: true,
        user: userWithPlan,
        token,
        role: userWithPlan.role || null,
        subscriptionPlan: normalizePlan(userWithPlan.plan || preferredPlan),
        onboardingCompleted: Boolean(userWithPlan.onboardingCompleted)
      }

      setAuth(next)

      persistAuth({ user: userWithPlan, token, rememberMe })

      return next
    } finally {
      setLoading(false)
    }
  }


  const setPlan = (plan) => {
    setAuth((prev) => {
      if (!prev?.isAuthenticated || !prev?.user) return prev
      const normalizedPlan = normalizePlan(plan)
      const next = {
        ...prev,
        user: { ...prev.user, plan: normalizedPlan },
        subscriptionPlan: normalizedPlan
      }
      localStorage.setItem(SELECTED_PLAN_KEY, plan)
      const storageKey = localStorage.getItem(TOKEN_KEY) ? STORAGE_KEY : SESSION_STORAGE_KEY
      const raw = localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey)
      if (raw) {
        try {
          const parsed = JSON.parse(raw)
          const payload = { ...parsed, user: { ...(parsed.user || {}), plan: normalizedPlan } }
          if (storageKey === STORAGE_KEY) localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
          if (storageKey === SESSION_STORAGE_KEY) sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload))
        } catch {
          // ignore
        }
      }
      return next
    })
  }

  const completeOnboarding = (onboardingPayload) => {
    setAuth((prev) => {
      if (!prev?.isAuthenticated || !prev?.user) return prev

      const nextUser = {
        ...prev.user,
        onboardingCompleted: true,
        onboardingData: onboardingPayload,
        companyName: onboardingPayload?.companySetup?.companyName || prev.user.companyName || ''
      }

      const next = {
        ...prev,
        user: nextUser,
        onboardingCompleted: true
      }

      const usersRaw = localStorage.getItem(AUTH_USERS_KEY)
      if (usersRaw) {
        try {
          const users = JSON.parse(usersRaw)
          const updatedUsers = users.map((entry) =>
            entry.email === nextUser.email
              ? {
                  ...entry,
                  onboardingCompleted: true,
                  onboardingData: onboardingPayload,
                  companyName: nextUser.companyName
                }
              : entry
          )
          localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(updatedUsers))
        } catch {
          // ignore
        }
      }

      const storageKey = localStorage.getItem(TOKEN_KEY) ? STORAGE_KEY : SESSION_STORAGE_KEY
      const raw = localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey)
      if (raw) {
        try {
          const parsed = JSON.parse(raw)
          const payload = { ...parsed, user: nextUser }
          if (storageKey === STORAGE_KEY) localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
          if (storageKey === SESSION_STORAGE_KEY) sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload))
        } catch {
          // ignore
        }
      }

      return next
    })
  }

  const logout = () => {
    const next = {
      isAuthenticated: false,
      user: null,
      token: null,
      role: null,
      subscriptionPlan: null,
      onboardingCompleted: false
    }
    setAuth(next)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(LEGACY_TOKEN_KEY)
    localStorage.removeItem('worksphere_user_id')
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    sessionStorage.removeItem(SESSION_TOKEN_KEY)
    sessionStorage.removeItem(LEGACY_TOKEN_KEY)
    sessionStorage.removeItem('worksphere_user_id')
  }

  const value = useMemo(
    () => ({ auth, login, logout, loading, setPlan, completeOnboarding }),
    [auth, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
