import React, { useState, useEffect } from 'react'
import { CalendarIcon, BellIcon, SunIcon, MoonIcon, TourIcon, SearchIcon, UserIcon } from './icons/Icons'
import { useTheme } from '../context/ThemeContext'
import { useGuidedTour } from '../context/GuidedTourContext'
import { playSoundIfEnabled } from '../services/soundService'
import CalendarPopup from './CalendarPopup'
import KeyboardShortcutsModal from './KeyboardShortcutsModal'
import Tooltip from './Tooltip'
import '../styles/Layout.css'
import '../styles/GuidedTour.css'

function EnterpriseHeader({ pageTitle = 'Dashboard' }) {
  const { theme, toggleTheme } = useTheme()
  const { startTour } = useGuidedTour()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showShortcuts, setShowShortcuts] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // ? key to show shortcuts
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const activeElement = document.activeElement
        // Don't trigger if typing in an input/textarea
        if (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault()
          setShowShortcuts(true)
          playSoundIfEnabled('click')
        }
      }
      // Ctrl+/ or Cmd+/ to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault()
        const searchInput = document.querySelector('.header-search input')
        if (searchInput) {
          searchInput.focus()
          playSoundIfEnabled('click')
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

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
        <Tooltip content="Notifications" position="bottom">
          <button 
            className="header-icon-btn"
            data-tour="notifications"
            aria-label="Notifications"
          >
            <BellIcon size={18} />
          </button>
        </Tooltip>
        <Tooltip content={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} position="bottom">
          <button 
            className="header-icon-btn" 
            data-tour="theme-toggle"
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
        </Tooltip>
        <Tooltip content="Calendar" position="bottom">
          <button 
            className="header-icon-btn" 
            data-tour="calendar"
            aria-label="Calendar"
            onClick={() => setIsCalendarOpen(!isCalendarOpen)}
          >
            <CalendarIcon size={18} />
          </button>
        </Tooltip>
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
      <KeyboardShortcutsModal 
        isOpen={showShortcuts} 
        onClose={() => setShowShortcuts(false)} 
      />
    </div>
  )
}

export default EnterpriseHeader

