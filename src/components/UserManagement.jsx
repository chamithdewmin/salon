import React, { useState, useEffect } from 'react'
import { UserIcon, UsersIcon, EyeIcon, EyeOffIcon, XIcon } from './icons/Icons'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { playSoundIfEnabled } from '../services/soundService'
import '../styles/UserManagement.css'
import '../styles/GlobalEnterprise.css'

function UserManagement() {
  const { userRole } = useAuth()
  const { success, error, info } = useNotification()
  const isAdmin = userRole === 'admin'

  const [users, setUsers] = useState([])
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    // Load users from localStorage or use default users
    const savedUsers = localStorage.getItem('users')
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers))
    } else {
      // Default users
      const defaultUsers = [
        { id: 1, username: 'admin', role: 'admin', password: '123' },
        { id: 2, username: 'user', role: 'staff', password: '123' },
      ]
      setUsers(defaultUsers)
      localStorage.setItem('users', JSON.stringify(defaultUsers))
    }
  }

  const getCurrentUser = () => {
    const savedAuth = localStorage.getItem('auth')
    if (savedAuth) {
      const auth = JSON.parse(savedAuth)
      return users.find(u => u.username === (auth.username || (auth.role === 'admin' ? 'admin' : 'user')))
    }
    return null
  }

  const handleChangePassword = (user) => {
    playSoundIfEnabled('click')
    setSelectedUser(user)
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    setShowPasswordForm(true)
    info(`Changing password for ${user.username}`)
  }

  const handleSubmitPasswordChange = (e) => {
    e.preventDefault()
    
    if (!passwordData.newPassword || passwordData.newPassword.length < 3) {
      error('Password must be at least 3 characters long')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      error('New passwords do not match')
      return
    }

    // If changing own password, verify current password
    const currentUser = getCurrentUser()
    if (selectedUser.id === currentUser?.id) {
      if (!passwordData.currentPassword) {
        error('Please enter your current password')
        return
      }
      
      // Verify current password
      const savedUsers = JSON.parse(localStorage.getItem('users') || '[]')
      const user = savedUsers.find(u => u.id === selectedUser.id)
      if (user && user.password !== passwordData.currentPassword) {
        error('Current password is incorrect')
        return
      }
    }

    // Update password
    const updatedUsers = users.map(u => 
      u.id === selectedUser.id 
        ? { ...u, password: passwordData.newPassword }
        : u
    )
    
    setUsers(updatedUsers)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    
    playSoundIfEnabled('create')
    
    // If changing own password, show warning about re-login
    if (selectedUser.id === currentUser?.id) {
      success(`Password changed successfully. Please log in again with your new password.`)
    } else {
      success(`Password changed successfully for ${selectedUser.username}`)
    }
    
    setShowPasswordForm(false)
    setSelectedUser(null)
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const handleCancelPasswordChange = () => {
    playSoundIfEnabled('click')
    setShowPasswordForm(false)
    setSelectedUser(null)
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const displayUsers = isAdmin ? users : [getCurrentUser()].filter(Boolean)

  return (
    <div className="user-management">
      <div className="page-header-actions">
        <div>
          <h2 className="page-title">User Management</h2>
          <p className="page-subtitle">
            {isAdmin ? 'Manage user accounts and passwords' : 'Change your password'}
          </p>
        </div>
      </div>

      {/* User List */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {isAdmin ? 'All Users' : 'My Account'}
          </h3>
          <span className="card-subtitle">
            {displayUsers.length} user{displayUsers.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="card-body">
          <div className="users-grid">
            {displayUsers.map(user => (
              <div key={user.id} className="user-card">
                <div className="user-card-header">
                  <div className="user-avatar">
                    {user.role === 'admin' ? (
                      <UsersIcon size={24} />
                    ) : (
                      <UserIcon size={24} />
                    )}
                  </div>
                  <div className="user-info">
                    <h4 className="user-name">{user.username}</h4>
                    <span className={`user-role badge ${user.role === 'admin' ? 'badge-primary' : 'badge-neutral'}`}>
                      {user.role === 'admin' ? 'Administrator' : 'Staff'}
                    </span>
                  </div>
                </div>
                <div className="user-card-footer">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleChangePassword(user)}
                  >
                    Change Password
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Password Change Form */}
      {showPasswordForm && selectedUser && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">
              Change Password for {selectedUser.username}
            </h3>
            <button
              className="btn-ghost btn-sm"
              onClick={handleCancelPasswordChange}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmitPasswordChange} className="card-body">
            {selectedUser.id === getCurrentUser()?.id && (
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    className="input"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => togglePasswordVisibility('current')}
                  >
                    {showPasswords.current ? (
                      <EyeOffIcon size={18} />
                    ) : (
                      <EyeIcon size={18} />
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  className="input"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  placeholder="Enter new password (min 3 characters)"
                  required
                  minLength={3}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePasswordVisibility('new')}
                >
                  {showPasswords.new ? (
                    <EyeOffIcon size={18} />
                  ) : (
                    <EyeIcon size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  className="input"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                  required
                  minLength={3}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePasswordVisibility('confirm')}
                >
                  {showPasswords.confirm ? (
                    <EyeOffIcon size={18} />
                  ) : (
                    <EyeIcon size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelPasswordChange}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Change Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default UserManagement
