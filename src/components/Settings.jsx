import React from 'react'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../context/NotificationContext'
import { playSoundIfEnabled } from '../services/soundService'
import '../styles/Settings.css'

function Settings() {
  const { theme, notifications, settings, toggleTheme, toggleNotifications, updateSetting } = useTheme()
  const { success, info } = useNotification()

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
              updateSetting('emailNotifications', !settings.emailNotifications)
            }}>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('emailNotifications', !settings.emailNotifications)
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
              updateSetting('smsNotifications', !settings.smsNotifications)
            }}>
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('smsNotifications', !settings.smsNotifications)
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
              updateSetting('autoSave', !settings.autoSave)
            }}>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('autoSave', !settings.autoSave)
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
              updateSetting('compactMode', !settings.compactMode)
            }}>
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('compactMode', !settings.compactMode)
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
              playSoundIfEnabled('toggle')
              updateSetting('soundEnabled', !settings.soundEnabled)
            }}>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('soundEnabled', !settings.soundEnabled)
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
              updateSetting('animationsEnabled', !settings.animationsEnabled)
            }}>
              <input
                type="checkbox"
                checked={settings.animationsEnabled}
                onChange={() => {
                  playSoundIfEnabled('toggle')
                  updateSetting('animationsEnabled', !settings.animationsEnabled)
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
              onChange={(e) => updateSetting('dateFormat', e.target.value)}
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
              onChange={(e) => updateSetting('timeFormat', e.target.value)}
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
              <button className="btn btn-secondary btn-sm" onClick={() => alert('Export feature coming soon!')}>
                Export JSON
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => alert('Export feature coming soon!')}>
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
                  localStorage.removeItem('cache')
                  alert('Cache cleared successfully!')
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
                  localStorage.removeItem('appSettings')
                  window.location.reload()
                }
              }}
            >
              Reset Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
