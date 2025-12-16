import React, { useState } from 'react'
import { SearchIcon, CalendarIcon, BellIcon, SunIcon, MoonIcon } from './icons/Icons'
import { useTheme } from '../context/ThemeContext'
import CalendarPopup from './CalendarPopup'
import '../styles/Layout.css'

function EnterpriseHeader({ pageTitle = 'Dashboard' }) {
  const { theme, toggleTheme } = useTheme()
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
          className="header-icon-btn" 
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>
        <button 
          className="header-icon-btn" 
          title="Calendar"
          onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        >
          <CalendarIcon size={18} />
        </button>
        <button className="header-icon-btn" title="Notifications">
          <BellIcon size={18} />
          <span className="badge"></span>
        </button>
        <div className="user-profile">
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

