import React from 'react'

const Icon = ({ children, className = '', size = 20, ...props }) => (
  <svg
    className={className}
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    style={{ 
      color: 'inherit',
      flexShrink: 0
    }}
    {...props}
  >
    {children}
  </svg>
)

// Dashboard Icon
export const DashboardIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </Icon>
)

// POS/Payment Icon
export const PaymentIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </Icon>
)

// Calendar/Appointments Icon
export const CalendarIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </Icon>
)

// Users/Customers Icon
export const UsersIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 00-3-3.87"></path>
    <path d="M16 3.13a4 4 0 010 7.75"></path>
  </Icon>
)

// User/Staff Icon
export const UserIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </Icon>
)

// Scissors/Services Icon
export const ScissorsIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <circle cx="6" cy="6" r="3"></circle>
    <circle cx="6" cy="18" r="3"></circle>
    <line x1="20" y1="4" x2="8.12" y2="15.88"></line>
    <line x1="14.47" y1="14.48" x2="20" y2="20"></line>
    <line x1="8.12" y1="8.12" x2="12" y2="12"></line>
  </Icon>
)

// Package/Inventory Icon
export const PackageIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </Icon>
)

// Chart/Reports Icon
export const ChartIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="18" y1="20" x2="18" y2="10"></line>
    <line x1="12" y1="20" x2="12" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="14"></line>
  </Icon>
)

// Settings Icon
export const SettingsIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"></path>
  </Icon>
)

// Help/Question Icon
export const HelpIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"></path>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </Icon>
)

// Logout Icon
export const LogoutIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </Icon>
)

// Search Icon
export const SearchIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <circle cx="11" cy="11" r="8"></circle>
    <path d="m21 21-4.35-4.35"></path>
  </Icon>
)

// Bell/Notifications Icon
export const BellIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 01-3.46 0"></path>
  </Icon>
)

// Edit/Pencil Icon
export const EditIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </Icon>
)

// Trash/Delete Icon
export const TrashIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
  </Icon>
)

// X/Close Icon
export const XIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </Icon>
)

// Eye/Visibility Icon
export const EyeIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </Icon>
)

// Eye Off Icon
export const EyeOffIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </Icon>
)

// Dollar/Money Icon
export const DollarIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"></path>
  </Icon>
)

// Shopping Bag Icon
export const ShoppingBagIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <path d="M16 10a4 4 0 01-8 0"></path>
  </Icon>
)

// Home/House Icon
export const HomeIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </Icon>
)

// Plus Icon
export const PlusIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </Icon>
)

// Minus Icon
export const MinusIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </Icon>
)

// Check Icon
export const CheckIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </Icon>
)

// Arrow Left Icon
export const ArrowLeftIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </Icon>
)

// Arrow Right Icon
export const ArrowRightIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </Icon>
)

// Mail/SMS Icon
export const MailIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </Icon>
)

// SMS/Send Message Icon
export const SmsIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    <line x1="9" y1="10" x2="15" y2="10"></line>
    <line x1="9" y1="14" x2="13" y2="14"></line>
  </Icon>
)

// Sun/Light Mode Icon
export const SunIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </Icon>
)

// Moon/Dark Mode Icon
export const MoonIcon = ({ className = '', size = 20 }) => (
  <Icon className={className} size={size}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </Icon>
)

