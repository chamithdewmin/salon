import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import '../styles/Sidebar.css'
import logo from '../../public/images/finzo logo.png'
import cashIcon from '../../public/images/cash.png'
import recordIcon from '../../public/images/record.png'
import serviceIcon from '../../public/images/service.png'
import logoutIcon from '../../public/images/logout.png'

function StaffSidebar({ activeView, onNavigate }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const menuItems = [
    { id: 'cashier', label: 'Cashier', icon: cashIcon },
    { id: 'appointments', label: 'Appointments', icon: recordIcon },
    { id: 'services', label: 'Services', icon: serviceIcon },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img src={logo} alt="Logo" className="sidebar-logo" />
        <p className="sidebar-slogan">CREATIVE HAIR DESIGN STUDIO</p>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar-button ${activeView === item.id ? 'selected' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <img src={item.icon} alt={item.label} className="button-icon" />
            {item.label}
          </button>
        ))}
      </nav>

      <button className="sidebar-button logout-button" onClick={handleLogout}>
        <img src={logoutIcon} alt="Logout" className="button-icon" />
        Logout
      </button>
    </div>
  )
}

export default StaffSidebar

