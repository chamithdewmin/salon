import React from 'react'
import '../styles/EmptyState.css'

function EmptyState({ 
  icon = '📋',
  title = 'No data found',
  message = 'There is no data to display at this time.',
  actionLabel = 'Add New',
  onAction = null,
  type = 'default' // 'default', 'search', 'error'
}) {
  return (
    <div className={`empty-state empty-state-${type}`}>
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{message}</p>
      {onAction && actionLabel && (
        <button className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
