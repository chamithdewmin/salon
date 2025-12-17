import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  DashboardIcon,
  PaymentIcon,
  CalendarIcon,
  UsersIcon,
  UserIcon,
  ScissorsIcon,
  PackageIcon,
  ChartIcon,
  SettingsIcon,
  HelpIcon,
  LogoutIcon,
  SmsIcon,
  DollarIcon,
  ReceiptIcon
} from './icons/Icons'
import '../styles/Layout.css'
import logo from '../assets/salon-logo.png'

function EnterpriseSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout, userRole } = useAuth()

  const isAdmin = userRole === 'admin'
  
  const adminMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, path: '/admin/dashboard' },
    { id: 'pos', label: 'POS Billing', icon: PaymentIcon, path: '/admin/cashier' },
    { id: 'appointments', label: 'Appointments', icon: CalendarIcon, path: '/admin/appointments' },
    { id: 'customers', label: 'Customers', icon: UsersIcon, path: '/admin/customers' },
    { id: 'services', label: 'Services', icon: ScissorsIcon, path: '/admin/services' },
    { id: 'staff', label: 'Staff', icon: UserIcon, path: '/admin/add-staff' },
    { id: 'expenses', label: 'Add Expenses', icon: DollarIcon, path: '/admin/expenses' },
    { id: 'transactions', label: 'Transactions', icon: ReceiptIcon, path: '/admin/transactions' },
    { id: 'salary', label: 'Salary Calculator', icon: PaymentIcon, path: '/admin/salary' },
    { id: 'sms', label: 'SMS Send', icon: SmsIcon, path: '/admin/sms' },
    { id: 'reports', label: 'Reports', icon: ChartIcon, path: '/admin/reports' },
    { id: 'users', label: 'User Management', icon: UsersIcon, path: '/admin/users' },
  ]

  const staffMenuItems = [
    { id: 'pos', label: 'POS Billing', icon: PaymentIcon, path: '/staff/cashier' },
    { id: 'appointments', label: 'Appointments', icon: CalendarIcon, path: '/staff/appointments' },
    { id: 'salary', label: 'My Salary', icon: PaymentIcon, path: '/staff/salary' },
  ]

  const menuItems = isAdmin ? adminMenuItems : staffMenuItems

  const generalItems = [
    { id: 'settings', label: 'Settings', icon: SettingsIcon, path: '/admin/settings' },
    { id: 'help', label: 'Help & Support', icon: HelpIcon, path: '/admin/help' },
  ]

  const isActive = (path) => {
    const currentPath = location.pathname
    // Handle dashboard and cashier special cases
    if (path === '/admin/dashboard') {
      return currentPath === '/admin/dashboard' || currentPath === '/admin' || currentPath === '/admin/'
    }
    if (path === '/admin/cashier') {
      return currentPath === '/admin/cashier'
    }
    if (path === '/staff/cashier') {
      return currentPath === '/staff/cashier' || currentPath === '/staff' || currentPath === '/staff/'
    }
    return currentPath === path || currentPath.startsWith(path + '/')
  }

  const handleNavigation = (path) => {
    navigate(path)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img src={logo} alt="Salon Logo" className="sidebar-logo" />
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          {menuItems.map((item) => {
            const IconComponent = item.icon
            return (
              <div
                key={item.id}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                data-tour={item.id}
                onClick={() => handleNavigation(item.path)}
              >
                <IconComponent className="nav-item-icon" size={20} />
                <span>{item.label}</span>
              </div>
            )
          })}
        </div>

        {isAdmin && (
        <div className="nav-section">
          {generalItems.map((item) => {
            const IconComponent = item.icon
            return (
              <div
                key={item.id}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                data-tour={item.id}
                onClick={() => handleNavigation(item.path)}
              >
                <IconComponent className="nav-item-icon" size={20} />
                <span>{item.label}</span>
              </div>
            )
          })}
        </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="nav-item" data-tour="logout" onClick={handleLogout}>
          <LogoutIcon className="nav-item-icon" size={20} />
          <span>Logout</span>
        </div>
      </div>
    </div>
  )
}

export default EnterpriseSidebar

