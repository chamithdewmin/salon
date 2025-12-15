import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState(null)

  useEffect(() => {
    // Check if user is already logged in
    const savedAuth = localStorage.getItem('auth')
    if (savedAuth) {
      const auth = JSON.parse(savedAuth)
      setIsAuthenticated(true)
      setUserRole(auth.role)
    }
  }, [])

  const login = (username, password) => {
    // Simple authentication (matching Java logic)
    if (username === 'admin' && password === '123') {
      setIsAuthenticated(true)
      setUserRole('admin')
      localStorage.setItem('auth', JSON.stringify({ role: 'admin' }))
      return { success: true, role: 'admin' }
    } else if (username === 'user' && password === '123') {
      setIsAuthenticated(true)
      setUserRole('staff')
      localStorage.setItem('auth', JSON.stringify({ role: 'staff' }))
      return { success: true, role: 'staff' }
    }
    return { success: false, message: 'Invalid username or password.' }
  }

  const logout = () => {
    setIsAuthenticated(false)
    setUserRole(null)
    localStorage.removeItem('auth')
  }

  const value = {
    isAuthenticated,
    userRole,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

