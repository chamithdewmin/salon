import React, { useEffect } from 'react'
import { XIcon, CheckIcon } from './icons/Icons'
import '../styles/Notification.css'

const Notification = ({ message, type = 'info', onClose, duration = 7000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckIcon size={20} className="notification-icon" style={{ color: 'var(--color-success)' }} />
      case 'error':
        return <XIcon size={20} className="notification-icon" style={{ color: 'var(--color-error)' }} />
      case 'warning':
        return <span style={{ fontSize: '20px' }}>⚠️</span>
      case 'info':
        return <span style={{ fontSize: '20px' }}>ℹ️</span>
      default:
        return null
    }
  }

  return (
    <div className={`notification notification-${type} notification-slide-in`}>
      <div className="notification-content">
        {getIcon()}
        <div className="notification-message">{message}</div>
      </div>
      <button
        className="notification-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        <XIcon size={16} />
      </button>
    </div>
  )
}

export default Notification
