import React, { useState } from 'react'
import { CalendarIcon, BellIcon, SunIcon, MoonIcon, TourIcon, SearchIcon, UserIcon } from './icons/Icons'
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
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="top-header">
      <div className="header-left">
        <div className="header-search">
          <SearchIcon className="header-search-icon" size={18} />
          <input
            type="text"
            placeholder="Search email, appearance, notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="header-right">
        <button 
          className="header-icon-btn"
          data-tour="notifications"
          title="Notifications"
        >
          <BellIcon size={18} />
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
        <div className="user-profile" data-tour="user-profile">
          <div className="user-avatar">
            <UserIcon size={20} />
          </div>
          <div className="user-name">Administrator</div>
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

