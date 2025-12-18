import React from 'react'
import '../styles/LoadingSpinner.css'

function LoadingSpinner({ size = 'medium', text = '', fullScreen = false }) {
  const sizeClass = `spinner-${size}`
  
  if (fullScreen) {
    return (
      <div className="loading-overlay">
        <div className="loading-content">
          <div className={`loading-spinner ${sizeClass}`}></div>
          {text && <p className="loading-text">{text}</p>}
        </div>
      </div>
    )
  }
  
  return (
    <div className="loading-inline">
      <div className={`loading-spinner ${sizeClass}`}></div>
      {text && <span className="loading-text">{text}</span>}
    </div>
  )
}

export default LoadingSpinner
