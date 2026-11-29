import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  useEffect(() => {
    if (!getToken()) return
    api('/auth/me').then(setUser).catch(() => setToken(null)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('auth-expired', onExpired)
    return () => window.removeEventListener('auth-expired', onExpired)
  }, [])

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', form: { username: email, password } })
    setToken(data.access_token)
    setUser(data.user)
    return data.user
  }

  const register = async (body) => {
    const data = await api('/auth/register', { method: 'POST', body })
    setToken(data.access_token)
    setUser(data.user)
    return data.user
  }

  const logout = () => { setToken(null); setUser(null) }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
