import React from 'react'
import { SearchIcon, CalendarIcon, BellIcon, HelpIcon } from './icons/Icons'
import '../styles/Layout.css'

function EnterpriseHeader({ pageTitle = 'Dashboard' }) {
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
        <button className="header-icon-btn" title="Calendar">
          <CalendarIcon size={18} />
        </button>
        <button className="header-icon-btn" title="Notifications">
          <BellIcon size={18} />
          <span className="badge"></span>
        </button>
        <button className="header-icon-btn" title="Help">
          <HelpIcon size={18} />
        </button>
        <div className="user-profile">
          <div className="user-avatar">A</div>
          <div className="user-info">
            <div className="user-name">Admin</div>
            <div className="user-role">Manager</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnterpriseHeader

