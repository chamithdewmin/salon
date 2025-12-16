import React from 'react'
import { useTheme } from '../context/ThemeContext'
import '../styles/Settings.css'

function Settings() {
  const { theme, notifications, settings, toggleTheme, toggleNotifications, updateSetting } = useTheme()

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1 className="settings-title">Settings</h1>
        <p className="settings-subtitle">Manage your application preferences</p>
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
            <div className="toggle-switch" onClick={toggleTheme}>
              <input
                type="checkbox"
                checked={theme === 'dark'}
                onChange={toggleTheme}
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
            <div className="toggle-switch" onClick={toggleNotifications}>
              <input
                type="checkbox"
                checked={notifications}
                onChange={toggleNotifications}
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
            <div className="toggle-switch" onClick={() => updateSetting('emailNotifications', !settings.emailNotifications)}>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={() => updateSetting('emailNotifications', !settings.emailNotifications)}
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
            <div className="toggle-switch" onClick={() => updateSetting('smsNotifications', !settings.smsNotifications)}>
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={() => updateSetting('smsNotifications', !settings.smsNotifications)}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.smsNotifications ? 'On' : 'Off'}</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Low Stock Alerts</h3>
              <p className="settings-item-description">Get notified when inventory is running low</p>
            </div>
            <div className="toggle-switch" onClick={() => updateSetting('lowStockAlerts', !settings.lowStockAlerts)}>
              <input
                type="checkbox"
                checked={settings.lowStockAlerts}
                onChange={() => updateSetting('lowStockAlerts', !settings.lowStockAlerts)}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">{settings.lowStockAlerts ? 'On' : 'Off'}</span>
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
            <div className="toggle-switch" onClick={() => updateSetting('autoSave', !settings.autoSave)}>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={() => updateSetting('autoSave', !settings.autoSave)}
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
            <div className="toggle-switch" onClick={() => updateSetting('compactMode', !settings.compactMode)}>
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={() => updateSetting('compactMode', !settings.compactMode)}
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
            <div className="toggle-switch" onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={() => updateSetting('soundEnabled', !settings.soundEnabled)}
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
            <div className="toggle-switch" onClick={() => updateSetting('animationsEnabled', !settings.animationsEnabled)}>
              <input
                type="checkbox"
                checked={settings.animationsEnabled}
                onChange={() => updateSetting('animationsEnabled', !settings.animationsEnabled)}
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

        {/* Language Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Language</h2>
          
          <div className="settings-item">
            <div className="settings-item-info">
              <h3 className="settings-item-title">Language</h3>
              <p className="settings-item-description">Select your preferred language</p>
            </div>
            <select
              className="settings-select"
              value={settings.language}
              onChange={(e) => updateSetting('language', e.target.value)}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="ar">Arabic</option>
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
