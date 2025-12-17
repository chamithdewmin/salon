import React, { useState } from 'react'
import { SearchIcon, CalendarIcon, BellIcon, SunIcon, MoonIcon, TourIcon } from './icons/Icons'
import { useTheme } from '../context/ThemeContext'
import { useGuidedTour } from '../context/GuidedTourContext'
import { playSoundIfEnabled } from '../services/soundService'
import CalendarPopup from './CalendarPopup'
import '../styles/Layout.css'
import '../styles/GuidedTour.css'

function EnterpriseHeader({ pageTitle = 'Dashboard' }) {
  const { theme, toggleTheme } = useTheme()
  const { startTour } = useGuidedTour()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  return (
    <div className="top-header">
      <div className="header-left">
        <h1 className="header-title">{pageTitle}</h1>
        <div className="header-search">
          <SearchIcon className="header-search-icon" size={18} />
          <input
            type="text"
            placeholder="Search appointments, customers, services..."
          />
        </div>
      </div>

      <div className="header-right">
        <button
          className="guided-tour-header-btn"
          data-tour="guided-tour-btn"
          onClick={() => {
            playSoundIfEnabled('click')
            startTour()
          }}
          title="Start Guided Tour"
        >
          <TourIcon size={16} />
          <span>Guided Tour</span>
        </button>
        <button 
          className="header-icon-btn"
          data-tour="theme-toggle"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>
        <button 
          className="header-icon-btn"
          data-tour="calendar"
          title="Calendar"
          onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        >
          <CalendarIcon size={18} />
        </button>
        <button 
          className="header-icon-btn"
          data-tour="notifications"
          title="Notifications"
        >
          <BellIcon size={18} />
          <span className="badge"></span>
        </button>
        <div className="user-profile" data-tour="user-profile">
          <div className="user-avatar">A</div>
          <div className="user-info">
            <div className="user-name">Admin</div>
            <div className="user-role">Manager</div>
          </div>
        </div>
      </div>
      
      <CalendarPopup
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        onDateSelect={(date) => {
          console.log('Selected date:', date)
          // You can add custom logic here when a date is selected
        }}
      />
    </div>
  )
}

export default EnterpriseHeader

