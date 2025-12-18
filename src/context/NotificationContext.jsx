import React, { createContext, useContext, useState, useCallback } from 'react'
import { useTheme } from './ThemeContext'
import NotificationContainer from '../components/NotificationContainer'

const NotificationContext = createContext()

export const useNotification = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider')
  }
  return context
}

export const NotificationProvider = ({ children }) => {
  const { notifications: notificationsEnabled } = useTheme()
  const [notifications, setNotifications] = useState([])

  const showNotification = useCallback((message, type = 'info', duration = 2000, action = null) => {
    // Only show notification if enabled in settings
    // Always allow error notifications for important feedback
    if (!notificationsEnabled && type !== 'error') {
      return null
    }

    const id = Date.now() + Math.random()
    const newNotification = { id, message, type, duration, action }
    
    setNotifications((prev) => [...prev, newNotification])
    
    return id
  }, [notificationsEnabled])

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }, [])

  const success = useCallback((message, duration = 2000) => {
    return showNotification(message, 'success', duration)
  }, [showNotification])

  const error = useCallback((message, duration = 2000) => {
    return showNotification(message, 'error', duration)
  }, [showNotification])

  const info = useCallback((message, duration = 2000) => {
    return showNotification(message, 'info', duration)
  }, [showNotification])

  const warning = useCallback((message, duration = 2000) => {
    return showNotification(message, 'warning', duration)
  }, [showNotification])

  const value = {
    notifications,
    showNotification,
    removeNotification,
    success,
    error,
    info,
    warning,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer notifications={notifications} removeNotification={removeNotification} />
    </NotificationContext.Provider>
  )
}
