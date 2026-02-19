import { createContext, useEffect, useMemo, useState } from 'react'
import { loginRequest } from '../services/authService'

const AuthContext = createContext(null)

const STORAGE_KEY = 'worksphere_auth_data'
const TOKEN_KEY = 'worksphere_token'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    const token = localStorage.getItem(TOKEN_KEY)
    if (!raw || !token) {
      return { isAuthenticated: false, user: null, token: null }
    }

    try {
      const parsed = JSON.parse(raw)
      return {
        isAuthenticated: true,
        user: parsed.user || null,
        token
      }
    } catch {
      return { isAuthenticated: false, user: null, token: null }
    }
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (auth.isAuthenticated && auth.token) {
      localStorage.setItem(TOKEN_KEY, auth.token)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: auth.user }))
    }
  }, [auth])

  const login = async ({ email, password, rememberMe }) => {
    try {
      setLoading(true)
      const response = await loginRequest({ email, password })
      const payload = response?.data || {}

      const token = payload.token || payload.accessToken || payload.jwt || null
      const user = payload.user || {
        name: payload.name || email,
        email,
        role: payload.role || 'Employee'
      }

      if (!token) {
        throw new Error('Invalid authentication response: missing token.')
      }

      const next = {
        isAuthenticated: true,
        user,
        token
      }

      setAuth(next)

      if (rememberMe) {
        localStorage.setItem(TOKEN_KEY, token)
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }))
      }

      return next
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    const next = { isAuthenticated: false, user: null, token: null }
    setAuth(next)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(TOKEN_KEY)
  }

  const value = useMemo(() => ({ auth, login, logout, loading }), [auth, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
