import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    return savedTheme || 'light'
  })

  const [notifications, setNotifications] = useState(() => {
    const savedNotifications = localStorage.getItem('notifications')
    return savedNotifications ? JSON.parse(savedNotifications) : true
  })

  const [settings, setSettings] = useState(() => {
    const savedSettings = localStorage.getItem('appSettings')
    return savedSettings ? JSON.parse(savedSettings) : {
      autoSave: true,
      compactMode: false,
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      soundEnabled: true,
      animationsEnabled: true,
      emailNotifications: true,
      smsNotifications: false,
    }
  })

  useEffect(() => {
    // Initialize theme on mount
    document.documentElement.setAttribute('data-theme', theme)
    
    // Initialize compact mode
    if (settings.compactMode) {
      document.documentElement.setAttribute('data-compact', 'true')
    } else {
      document.documentElement.removeAttribute('data-compact')
    }
    
    // Initialize animations
    if (settings.animationsEnabled) {
      document.documentElement.setAttribute('data-animations', 'true')
    } else {
      document.documentElement.setAttribute('data-animations', 'false')
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings))
    
    // Apply compact mode
    if (settings.compactMode) {
      document.documentElement.setAttribute('data-compact', 'true')
    } else {
      document.documentElement.removeAttribute('data-compact')
    }
    
    // Apply animations
    if (settings.animationsEnabled) {
      document.documentElement.setAttribute('data-animations', 'true')
    } else {
      document.documentElement.setAttribute('data-animations', 'false')
    }
  }, [settings])

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light')
  }

  const toggleNotifications = () => {
    setNotifications(prev => !prev)
  }

  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const value = {
    theme,
    notifications,
    settings,
    toggleTheme,
    toggleNotifications,
    updateSetting,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
