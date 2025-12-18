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
    // Check if user is already logged in on mount and refresh
    const checkAuth = () => {
      const savedAuth = localStorage.getItem('auth')
      if (savedAuth) {
        try {
          const auth = JSON.parse(savedAuth)
          setIsAuthenticated(true)
          setUserRole(auth.role)
        } catch (e) {
          console.error('Error parsing auth:', e)
          localStorage.removeItem('auth')
        }
      }
    }
    
    checkAuth()
    
    // Also check on storage events (for multi-tab sync)
    const handleStorageChange = (e) => {
      if (e.key === 'auth') {
        checkAuth()
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const login = async (username, password) => {
    try {
      const { authAPI } = await import('../services/api')
      const response = await authAPI.login(username, password)
      
      if (response.success && response.user) {
        setIsAuthenticated(true)
        setUserRole(response.user.role)
        localStorage.setItem('auth', JSON.stringify({ 
          role: response.user.role, 
          username: response.user.username,
          id: response.user.id
        }))
        return { success: true, role: response.user.role }
      }
      
      return { success: false, message: response.message || 'Invalid username or password.' }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, message: error.message || 'Login failed. Please try again.' }
    }
  }

  const logout = async () => {
    try {
      const { authAPI } = await import('../services/api')
      await authAPI.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setIsAuthenticated(false)
      setUserRole(null)
      localStorage.removeItem('auth')
    }
  }

  const value = {
    isAuthenticated,
    userRole,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

