import React, { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'
import { GuidedTourProvider } from './context/GuidedTourContext'
import { initializeReminderChecker } from './services/appointmentReminderService'
import Login from './pages/EnterpriseLogin'
import AdminDashboard from './pages/AdminDashboard'
import StaffDashboard from './pages/StaffDashboard'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Give auth context time to check localStorage
    const timer = setTimeout(() => {
      setIsChecking(false)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  if (isChecking) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/*"
        element={
          <ProtectedRoute>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  )
}

function App() {
  useEffect(() => {
    // Initialize reminder checker when app starts
    initializeReminderChecker()
  }, [])

  return (
    <ThemeProvider>
    <AuthProvider>
        <NotificationProvider>
          <GuidedTourProvider>
      <Router>
        <AppRoutes />
      </Router>
          </GuidedTourProvider>
        </NotificationProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}

export default App

