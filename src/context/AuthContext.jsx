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
    // Check users from localStorage first, then fallback to default
    const savedUsers = localStorage.getItem('users')
    let users = []
    
    if (savedUsers) {
      users = JSON.parse(savedUsers)
    } else {
      // Default users
      users = [
        { id: 1, username: 'admin', role: 'admin', password: '123' },
        { id: 2, username: 'user', role: 'staff', password: '123' },
      ]
      localStorage.setItem('users', JSON.stringify(users))
    }
    
    // Find user by username and password
    const user = users.find(u => u.username === username && u.password === password)
    
    if (user) {
      setIsAuthenticated(true)
      setUserRole(user.role)
      localStorage.setItem('auth', JSON.stringify({ role: user.role, username: user.username }))
      return { success: true, role: user.role }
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

