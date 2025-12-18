import React, { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'
import { playSoundIfEnabled } from '../services/soundService'
import { XIcon } from './icons/Icons'
import '../styles/Settings.css'

function Settings() {
  const { theme, notifications, settings, toggleTheme, toggleNotifications, updateSetting } = useTheme()
  const { success, info, error } = useNotification()
  const { userRole } = useAuth()
  const [showResetModal, setShowResetModal] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [isResetting, setIsResetting] = useState(false)

  // Collect all data from localStorage
  const collectAllData = () => {
    const allData = {
      exportDate: new Date().toISOString(),
      exportVersion: '1.0',
      settings: {
        theme: localStorage.getItem('theme') || null,
        notifications: localStorage.getItem('notifications') || null,
        appSettings: (() => {
          try {
            return JSON.parse(localStorage.getItem('appSettings') || '{}')
          } catch {
            return {}
          }
        })(),
      },
      authentication: {
        auth: (() => {
          try {
            return JSON.parse(localStorage.getItem('auth') || 'null')
          } catch {
            return null
          }
        })(),
        users: (() => {
          try {
            return JSON.parse(localStorage.getItem('users') || '[]')
          } catch {
            return []
          }
        })(),
      },
      appointments: {
        reminders: (() => {
          try {
            return JSON.parse(localStorage.getItem('appointment_reminders') || '[]')
          } catch {
            return []
          }
        })(),
      },
      sms: {
        emergencyTemplates: (() => {
          try {
            return JSON.parse(localStorage.getItem('emergency_templates') || '[]')
          } catch {
            return []
          }
        })(),
      },
      tour: {
        completed: localStorage.getItem('guidedTourCompleted') || null,
        seen: localStorage.getItem('guidedTourSeen') || null,
      },
      // Get all other localStorage items
      otherData: {},
    }

    // Collect any other localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && !allData.settings[key] && !allData.authentication[key] && 
          !allData.appointments[key] && !allData.sms[key] && !allData.tour[key]) {
        try {
          const value = localStorage.getItem(key)
          // Try to parse as JSON, if fails keep as string
          try {
            allData.otherData[key] = JSON.parse(value)
          } catch {
            allData.otherData[key] = value
          }
        } catch (error) {
          console.error(`Error reading ${key}:`, error)
        }
      }
    }

    return allData
  }

  // Convert JSON to CSV with better formatting
  const jsonToCSV = (data) => {
    const escapeCSV = (str) => {
      if (str === null || str === undefined) return ''
      const stringValue = String(str)
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    }

    const flattenObject = (obj, prefix = '', rows = []) => {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const newKey = prefix ? `${prefix}.${key}` : key
          const value = obj[key]
          
          if (value === null || value === undefined) {
            rows.push({ key: newKey, value: '' })
          } else if (Array.isArray(value)) {
            if (value.length === 0) {
              rows.push({ key: newKey, value: '[]' })
            } else {
              value.forEach((item, index) => {
                if (typeof item === 'object' && item !== null) {
                  flattenObject(item, `${newKey}[${index}]`, rows)
                } else {
                  rows.push({ key: `${newKey}[${index}]`, value: item })
                }
              })
            }
          } else if (typeof value === 'object') {
            flattenObject(value, newKey, rows)
          } else {
            rows.push({ key: newKey, value: value })
          }
        }
      }
      return rows
    }

    const flattened = flattenObject(data)
    const headers = ['Key', 'Value']
    const csvRows = [headers.map(escapeCSV).join(',')]

    flattened.forEach(row => {
      csvRows.push(`${escapeCSV(row.key)},${escapeCSV(row.value)}`)
    })

    return csvRows.join('\n')
  }

  // Export as JSON
  const handleExportJSON = () => {
    try {
      playSoundIfEnabled('click')
      const allData = collectAllData()
      const jsonString = JSON.stringify(allData, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salon-data-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      success('Data exported as JSON successfully!')
    } catch (error) {
      console.error('Error exporting JSON:', error)
      info('Error exporting data. Please try again.')
    }
  }

  // Export as CSV
  const handleExportCSV = () => {
    try {
      playSoundIfEnabled('click')
      const allData = collectAllData()
      const csvString = jsonToCSV(allData)
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salon-data-export-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      success('Data exported as CSV successfully!')
    } catch (error) {
      console.error('Error exporting CSV:', error)
      info('Error exporting data. Please try again.')
    }
  }

  // Get admin password from users
  const getAdminPassword = () => {
    try {
      const savedUsers = localStorage.getItem('users')
      if (savedUsers) {
        const users = JSON.parse(savedUsers)
        const admin = users.find(u => u.role === 'admin')
        return admin ? admin.password : '123' // Default admin password
      }
      return '123' // Default admin password
    } catch {
      return '123' // Default admin password
    }
  }

  // Handle reset data with password confirmation
  const handleResetData = () => {
    setShowResetModal(true)
    setResetPassword('')
  }

  // Confirm and delete all data
  const confirmResetData = () => {
    if (!resetPassword.trim()) {
      error('Please enter the admin password')
      return
    }

    setIsResetting(true)
    playSoundIfEnabled('delete')

    // Get admin password
    const adminPassword = getAdminPassword()

    // Verify password
    if (resetPassword !== adminPassword) {
      setIsResetting(false)
      error('Incorrect password. Data was not deleted.')
      setResetPassword('')
      return
    }

    // Password is correct, delete all data
    try {
      // Get all keys
      const keys = Object.keys(localStorage)
      
      // Remove each key
      keys.forEach(key => {
        localStorage.removeItem(key)
      })
      
      // Also clear sessionStorage
      sessionStorage.clear()
      
      success('All data has been permanently deleted. The page will reload now.')
      
      // Reload after a short delay
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (err) {
      console.error('Error clearing data:', err)
      setIsResetting(false)
      error('An error occurred while clearing data. Please try again.')
    }
  }

  return (
    <div className="settings-container">
      <div className="page-header-section">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure application settings and preferences.</p>
      </div>

      <div className="settings-content">
        {/* Appearance Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Appearance</h2>
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Theme</h3>
              <p className="settings-item-description">Switch between light and dark mode</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              toggleTheme()
            }}>
              <input
                type="checkbox"
                checked={theme === 'dark'}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  toggleTheme()
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </div>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Notifications</h2>
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Enable Notifications</h3>
              <p className="settings-item-description">Receive alerts and updates</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const willBeEnabled = !notifications
              toggleNotifications()
              // Show notification only when enabling (since disabling would prevent it from showing)
              if (willBeEnabled) {
                setTimeout(() => success('Notifications enabled'), 100)
              }
            }}>
              <input
                type="checkbox"
                checked={notifications}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const willBeEnabled = !notifications
                  toggleNotifications()
                  // Show notification only when enabling (since disabling would prevent it from showing)
                  if (willBeEnabled) {
                    setTimeout(() => success('Notifications enabled'), 100)
                  }
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{notifications ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Email Notifications</h3>
              <p className="settings-item-description">Receive notifications via email</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const newValue = !settings.emailNotifications
              updateSetting('emailNotifications', newValue)
              setTimeout(() => {
                success(`Email notifications ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const newValue = !settings.emailNotifications
                  updateSetting('emailNotifications', newValue)
                  setTimeout(() => {
                    success(`Email notifications ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.emailNotifications ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">SMS Notifications</h3>
              <p className="settings-item-description">Receive notifications via SMS</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const newValue = !settings.smsNotifications
              updateSetting('smsNotifications', newValue)
              setTimeout(() => {
                success(`SMS notifications ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const newValue = !settings.smsNotifications
                  updateSetting('smsNotifications', newValue)
                  setTimeout(() => {
                    success(`SMS notifications ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.smsNotifications ? 'On' : 'Off'}</span>
            </div>
          </div>

        </div>

        {/* General Settings */}
        <div className="settings-section">
          <h2 className="settings-section-title">General</h2>
          
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Auto Save</h3>
              <p className="settings-item-description">Automatically save changes</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const newValue = !settings.autoSave
              updateSetting('autoSave', newValue)
              setTimeout(() => {
                success(`Auto save ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const newValue = !settings.autoSave
                  updateSetting('autoSave', newValue)
                  setTimeout(() => {
                    success(`Auto save ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.autoSave ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Compact Mode</h3>
              <p className="settings-item-description">Reduce spacing for more content</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const newValue = !settings.compactMode
              updateSetting('compactMode', newValue)
              setTimeout(() => {
                success(`Compact mode ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const newValue = !settings.compactMode
                  updateSetting('compactMode', newValue)
                  setTimeout(() => {
                    success(`Compact mode ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.compactMode ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Sound Effects</h3>
              <p className="settings-item-description">Play sounds for actions</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              // Play sound before disabling if currently enabled
              if (settings.soundEnabled) {
                playSoundIfEnabled('toggle')
              }
              const newValue = !settings.soundEnabled
              updateSetting('soundEnabled', newValue)
              setTimeout(() => {
                success(`Sound effects ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={() => {
                  // Play sound before disabling if currently enabled
                  if (settings.soundEnabled) {
                    playSoundIfEnabled('toggle')
                  }
                  const newValue = !settings.soundEnabled
                  updateSetting('soundEnabled', newValue)
                  setTimeout(() => {
                    success(`Sound effects ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.soundEnabled ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Animations</h3>
              <p className="settings-item-description">Enable smooth transitions and animations</p>
            </div>
            <div className="toggle-switch" onClick={() => {
              playSoundIfEnabled('toggle')
              const newValue = !settings.animationsEnabled
              updateSetting('animationsEnabled', newValue)
              setTimeout(() => {
                success(`Animations ${newValue ? 'enabled' : 'disabled'}`)
              }, 100)
            }}>
              <input
                type="checkbox"
                checked={settings.animationsEnabled}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  const newValue = !settings.animationsEnabled
                  updateSetting('animationsEnabled', newValue)
                  setTimeout(() => {
                    success(`Animations ${newValue ? 'enabled' : 'disabled'}`)
                  }, 100)
                }}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.animationsEnabled ? 'On' : 'Off'}</span>
            </div>
          </div>
        </div>

        {/* Date & Time Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Date & Time</h2>
          
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Date Format</h3>
              <p className="settings-item-description">Choose your preferred date format</p>
            </div>
            <select
              className="settings-select"
              value={settings.dateFormat}
              onChange={(e) => {
                updateSetting('dateFormat', e.target.value)
                setTimeout(() => {
                  success(`Date format changed to ${e.target.value}`)
                }, 100)
              }}
            >
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="DD MMM YYYY">DD MMM YYYY</option>
            </select>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Time Format</h3>
              <p className="settings-item-description">Choose 12-hour or 24-hour format</p>
            </div>
            <select
              className="settings-select"
              value={settings.timeFormat}
              onChange={(e) => {
                updateSetting('timeFormat', e.target.value)
                setTimeout(() => {
                  success(`Time format changed to ${e.target.value === '12h' ? '12 Hour (AM/PM)' : '24 Hour'}`)
                }, 100)
              }}
            >
              <option value="12h">12 Hour (AM/PM)</option>
              <option value="24h">24 Hour</option>
            </select>
          </div>
        </div>

        {/* Data Management */}
        <div className="settings-section">
          <h2 className="settings-section-title">Data Management</h2>
          
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Export Data</h3>
              <p className="settings-item-description">Download your data as JSON or CSV</p>
            </div>
            <div className="settings-actions">
              <button className="btn btn-secondary btn-sm" onClick={handleExportJSON}>
                Export JSON
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
                Export CSV
              </button>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Clear Cache</h3>
              <p className="settings-item-description">Clear cached data to free up space</p>
            </div>
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={() => {
                if (window.confirm('Are you sure you want to clear the cache?')) {
                  playSoundIfEnabled('click')
                  localStorage.removeItem('cache')
                  success('Cache cleared successfully!')
                }
              }}
            >
              Clear Cache
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Reset Settings</h3>
              <p className="settings-item-description">Reset all settings to default values</p>
            </div>
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={() => {
                if (window.confirm('Are you sure you want to reset all settings? This cannot be undone.')) {
                  playSoundIfEnabled('delete')
                  localStorage.removeItem('appSettings')
                  success('Settings reset. Page will reload...')
                  setTimeout(() => {
                    window.location.reload()
                  }, 1000)
                }
              }}
            >
              Reset Settings
            </button>
          </div>

          <div className="settings-item settings-item-danger">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Reset All Data</h3>
              <p className="settings-item-description">
                <strong>Warning:</strong> This will permanently delete all data, settings, appointments, customers, staff, services, expenses, and everything else in the system. This action cannot be undone.
              </p>
            </div>
            <button 
              className="btn btn-danger btn-sm" 
              onClick={handleResetData}
              disabled={userRole !== 'admin'}
            >
              Reset All Data
            </button>
          </div>
        </div>
      </div>

      {/* Reset Data Confirmation Modal */}
      {showResetModal && (
        <div className="reset-modal-overlay" onClick={() => !isResetting && setShowResetModal(false)}>
          <div className="reset-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reset-modal-header">
              <div>
                <h3 className="reset-modal-title">⚠️ Reset All Data</h3>
                <p className="reset-modal-subtitle">Enter admin password to confirm deletion</p>
              </div>
              <button
                className="btn-ghost btn-sm"
                onClick={() => {
                  if (!isResetting) {
                    setShowResetModal(false)
                    setResetPassword('')
                  }
                }}
                disabled={isResetting}
              >
                <XIcon size={20} />
              </button>
            </div>
            <div className="reset-modal-body">
              <div className="reset-warning-box">
                <p><strong>This action will permanently delete:</strong></p>
                <ul>
                  <li>All appointments</li>
                  <li>All customers</li>
                  <li>All staff members</li>
                  <li>All services</li>
                  <li>All expenses</li>
                  <li>All transactions</li>
                  <li>All settings</li>
                  <li>Everything else in the system</li>
                </ul>
                <p><strong>This action CANNOT be undone!</strong></p>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Password</label>
                <input
                  type="password"
                  className="input"
                  placeholder="Enter admin password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !isResetting) {
                      confirmResetData()
                    }
                  }}
                  disabled={isResetting}
                  autoFocus
                />
              </div>
            </div>
            <div className="reset-modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowResetModal(false)
                  setResetPassword('')
                }}
                disabled={isResetting}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmResetData}
                disabled={isResetting || !resetPassword.trim()}
              >
                {isResetting ? 'Deleting...' : 'Delete All Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
