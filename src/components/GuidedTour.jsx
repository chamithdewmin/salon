import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useGuidedTour } from '../context/GuidedTourContext'
import { useAuth } from '../context/AuthContext'
import { XIcon, ChevronRightIcon, ChevronLeftIcon } from './icons/Icons'
import '../styles/GuidedTour.css'

const tourSteps = [
  {
    id: 'dashboard',
    title: 'Dashboard Overview',
    description: 'The dashboard provides a comprehensive overview of your salon\'s performance, including revenue statistics, appointment summaries, staff performance metrics, and quick access to frequently used features.',
    target: '.sidebar .nav-item[data-tour="dashboard"]',
    position: 'right',
    route: '/admin/dashboard',
  },
  {
    id: 'pos',
    title: 'POS Billing System',
    description: 'Create new orders, appointments, and invoices. Process payments, select services, assign staff members, and complete transactions quickly and efficiently.',
    target: '.sidebar .nav-item[data-tour="pos"]',
    position: 'right',
    route: '/admin/cashier',
  },
  {
    id: 'appointments',
    title: 'Appointment Management',
    description: 'Schedule and manage customer appointments. View upcoming appointments, track completed sessions, and send automatic SMS notifications to customers.',
    target: '.sidebar .nav-item[data-tour="appointments"]',
    position: 'right',
    route: '/admin/appointments',
  },
  {
    id: 'customers',
    title: 'Customer Management',
    description: 'Manage your customer database. View customer profiles, track service history, manage loyalty points, and access customer contact information.',
    target: '.sidebar .nav-item[data-tour="customers"]',
    position: 'right',
    route: '/admin/customers',
  },
  {
    id: 'services',
    title: 'Services & Products Management',
    description: 'Manage your salon\'s services and products. Add, edit, or remove services, set prices, organize by categories, and track service performance.',
    target: '.sidebar .nav-item[data-tour="services"]',
    position: 'right',
    route: '/admin/services',
  },
  {
    id: 'staff',
    title: 'Staff Management',
    description: 'Manage staff members and their profiles. Add staff, assign roles, track performance, and manage staff schedules and information.',
    target: '.sidebar .nav-item[data-tour="staff"]',
    position: 'right',
    route: '/admin/add-staff',
  },
  {
    id: 'expenses',
    title: 'Expense Management',
    description: 'Track and manage salon expenses. Add new expenses, categorize spending, and monitor operational costs to maintain financial control.',
    target: '.sidebar .nav-item[data-tour="expenses"]',
    position: 'right',
    route: '/admin/expenses',
  },
  {
    id: 'transactions',
    title: 'Transaction Tracking',
    description: 'View and manage all financial transactions. Track income and expenses, filter by date range, staff, or customer, and generate transaction reports.',
    target: '.sidebar .nav-item[data-tour="transactions"]',
    position: 'right',
    route: '/admin/transactions',
  },
  {
    id: 'salary',
    title: 'Salary Calculator',
    description: 'Calculate staff salaries based on the 50-50 commission model. Select staff members, choose date ranges, and generate accurate salary reports.',
    target: '.sidebar .nav-item[data-tour="salary"]',
    position: 'right',
    route: '/admin/salary',
  },
  {
    id: 'sms',
    title: 'SMS Sender',
    description: 'Send SMS notifications to customers. Create and send appointment reminders, promotional messages, and important updates directly from the system.',
    target: '.sidebar .nav-item[data-tour="sms"]',
    position: 'right',
    route: '/admin/sms',
  },
  {
    id: 'reports',
    title: 'Reports & Analytics',
    description: 'Access comprehensive reports and analytics. View revenue trends, service performance, staff productivity, and generate detailed business insights.',
    target: '.sidebar .nav-item[data-tour="reports"]',
    position: 'right',
    route: '/admin/reports',
  },
  {
    id: 'users',
    title: 'User Management',
    description: 'Manage user accounts and passwords. Administrators can change any user\'s password, while staff can update their own account credentials.',
    target: '.sidebar .nav-item[data-tour="users"]',
    position: 'right',
    route: '/admin/users',
  },
  {
    id: 'settings',
    title: 'Settings & Configuration',
    description: 'Configure system settings including appearance (light/dark mode), notifications, date formats, sound effects, and other application preferences.',
    target: '.sidebar .nav-item[data-tour="settings"]',
    position: 'right',
    route: '/admin/settings',
  },
  {
    id: 'help',
    title: 'Help & Support',
    description: 'Access user guides, report bugs, and find answers to frequently asked questions. Get help with using the system and troubleshooting issues.',
    target: '.sidebar .nav-item[data-tour="help"]',
    position: 'right',
    route: '/admin/help',
  },
  {
    id: 'guided-tour-btn',
    title: 'Guided Tour',
    description: 'Access the guided tour anytime to learn about the system features. Click this button to restart the tour and explore all available functions.',
    target: '[data-tour="guided-tour-btn"]',
    position: 'bottom',
    route: null,
  },
  {
    id: 'theme-toggle',
    title: 'Theme Toggle',
    description: 'Switch between light and dark mode. Customize the appearance of the application to match your preference and working environment.',
    target: '[data-tour="theme-toggle"]',
    position: 'bottom',
    route: null,
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Quick access to the calendar view. View appointments, select dates, and navigate through different time periods for better scheduling.',
    target: '[data-tour="calendar"]',
    position: 'bottom',
    route: null,
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'View system notifications and alerts. Stay updated with important messages, reminders, and system announcements.',
    target: '[data-tour="notifications"]',
    position: 'bottom',
    route: null,
  },
  {
    id: 'user-profile',
    title: 'User Profile',
    description: 'View your user profile information. See your role, account details, and access profile-related settings and options.',
    target: '[data-tour="user-profile"]',
    position: 'bottom',
    route: null,
  },
  {
    id: 'logout',
    title: 'Logout',
    description: 'Sign out of your account securely. Click this button to end your session and return to the login page.',
    target: '.sidebar-footer .nav-item[data-tour="logout"]',
    position: 'right',
    route: null,
  },
]

function GuidedTour() {
  const {
    isActive,
    currentStep,
    nextStep,
    previousStep,
    skipTour,
    finishTour,
  } = useGuidedTour()

  const navigate = useNavigate()
  const location = useLocation()
  const { userRole } = useAuth()
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const [spotlightPosition, setSpotlightPosition] = useState({ top: 0, left: 0, width: 0, height: 0 })
  const overlayRef = useRef(null)
  const tooltipRef = useRef(null)

  // Filter tour steps based on user role
  const filteredSteps = tourSteps.filter(step => {
    if (userRole === 'staff') {
      // Staff can see: POS, Appointments, Services, Salary, header buttons, and logout
      return ['pos', 'appointments', 'services', 'salary', 'guided-tour-btn', 'theme-toggle', 'calendar', 'notifications', 'user-profile', 'logout'].includes(step.id)
    }
    // Admin sees all steps
    return true
  })

  const currentStepData = filteredSteps[currentStep]
  const isLastStep = currentStep === filteredSteps.length - 1
  const isFirstStep = currentStep === 0

  useEffect(() => {
    if (!isActive || !currentStepData) return

    // Navigate to the route if needed (only for sidebar items with routes)
    if (currentStepData.route && !location.pathname.includes(currentStepData.route.split('/').pop())) {
      navigate(currentStepData.route)
      // Wait longer for navigation to complete
      setTimeout(() => {
        updateSpotlightPosition()
        // Reposition after tooltip renders to get actual height
        setTimeout(() => {
          updateSpotlightPosition()
        }, 200)
      }, 500)
    } else {
      // For header buttons without routes, position immediately
      setTimeout(() => {
        updateSpotlightPosition()
        // Reposition after tooltip renders
        setTimeout(() => {
          updateSpotlightPosition()
        }, 200)
      }, 100)
    }
  }, [isActive, currentStep, currentStepData, navigate, location.pathname])

  useEffect(() => {
    if (isActive) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      // Clean up highlight classes when tour ends
      document.querySelectorAll('.guided-tour-highlighted').forEach(el => {
        el.classList.remove('guided-tour-highlighted')
      })
    }

    return () => {
      document.body.style.overflow = ''
      // Clean up highlight classes on unmount
      document.querySelectorAll('.guided-tour-highlighted').forEach(el => {
        el.classList.remove('guided-tour-highlighted')
      })
    }
  }, [isActive])

  const updateSpotlightPosition = () => {
    if (!currentStepData?.target) return

    const targetElement = document.querySelector(currentStepData.target)
    if (!targetElement) {
      // If target not found, try again after a short delay
      setTimeout(() => {
        const retryElement = document.querySelector(currentStepData.target)
        if (retryElement) {
          positionSpotlight(retryElement)
        }
      }, 500)
      return
    }

    positionSpotlight(targetElement)
  }

  const positionSpotlight = (element) => {
    // Remove highlight class from all elements
    document.querySelectorAll('.guided-tour-highlighted').forEach(el => {
      el.classList.remove('guided-tour-highlighted')
    })
    
    // Add highlight class to current element
    element.classList.add('guided-tour-highlighted')
    
    const rect = element.getBoundingClientRect()
    const padding = 8

    setSpotlightPosition({
      top: rect.top - padding,
      left: rect.left - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    })

    // Position tooltip - get actual tooltip height from DOM if possible
    const tooltipRefElement = tooltipRef.current
    const tooltipWidth = 400
    const estimatedTooltipHeight = tooltipRefElement ? tooltipRefElement.offsetHeight : 280
    const tooltipHeight = estimatedTooltipHeight
    const spacing = 20
    const bottomPadding = 40 // Extra padding from bottom to ensure buttons are visible

    let top = rect.top + rect.height / 2 - tooltipHeight / 2
    let left = 0

    if (currentStepData.position === 'right') {
      left = rect.right + spacing
    } else if (currentStepData.position === 'left') {
      left = rect.left - tooltipWidth - spacing
    } else if (currentStepData.position === 'top') {
      left = rect.left + rect.width / 2 - tooltipWidth / 2
      top = rect.top - tooltipHeight - spacing
    } else {
      // bottom
      left = rect.left + rect.width / 2 - tooltipWidth / 2
      top = rect.bottom + spacing
    }

    // Keep tooltip within viewport with better boundary detection
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    // Horizontal positioning
    if (left + tooltipWidth > viewportWidth) {
      left = viewportWidth - tooltipWidth - 20
    }
    if (left < 20) {
      left = 20
    }

    // Vertical positioning - ensure tooltip doesn't go below viewport
    if (top + tooltipHeight > viewportHeight - bottomPadding) {
      // Move tooltip up so buttons are visible
      top = viewportHeight - tooltipHeight - bottomPadding
    }
    // Ensure tooltip doesn't go above viewport
    if (top < 20) {
      top = 20
    }

    // For right-positioned tooltips near bottom, adjust to show above element
    if (currentStepData.position === 'right' && rect.bottom > viewportHeight - tooltipHeight - bottomPadding) {
      // Position tooltip above the element to ensure buttons are visible
      top = rect.top - tooltipHeight - spacing
      // If that goes above viewport, position it at the top
      if (top < 20) {
        top = 20
      }
      // Final check - ensure it doesn't go below viewport
      if (top + tooltipHeight > viewportHeight - bottomPadding) {
        top = viewportHeight - tooltipHeight - bottomPadding
      }
    }

    setTooltipPosition({ top, left })
  }

  if (!isActive || !currentStepData) return null

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="guided-tour-overlay"
        onClick={(e) => {
          // Prevent closing on overlay click, only allow skip button
          e.stopPropagation()
        }}
      >
        {/* Spotlight */}
        <div
          className="guided-tour-spotlight"
          style={{
            top: `${spotlightPosition.top}px`,
            left: `${spotlightPosition.left}px`,
            width: `${spotlightPosition.width}px`,
            height: `${spotlightPosition.height}px`,
          }}
        />
      </div>

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="guided-tour-tooltip"
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
        }}
      >
        <div className="guided-tour-tooltip-header">
          <div>
            <div className="guided-tour-step-indicator">
              Step {currentStep + 1} of {filteredSteps.length || tourSteps.length}
            </div>
            <h3 className="guided-tour-tooltip-title">{currentStepData.title}</h3>
          </div>
          <button
            className="guided-tour-close-btn"
            onClick={skipTour}
            aria-label="Close tour"
          >
            <XIcon size={18} />
          </button>
        </div>

        <p className="guided-tour-tooltip-description">
          {currentStepData.description}
        </p>

        <div className="guided-tour-tooltip-footer">
          <div className="guided-tour-progress">
            {(filteredSteps.length > 0 ? filteredSteps : tourSteps).map((_, index) => (
              <div
                key={index}
                className={`guided-tour-progress-dot ${
                  index === currentStep ? 'active' : index < currentStep ? 'completed' : ''
                }`}
              />
            ))}
          </div>

          <div className="guided-tour-actions">
            <button
              className="guided-tour-btn guided-tour-btn-secondary"
              onClick={skipTour}
            >
              Skip Tour
            </button>
            <div className="guided-tour-nav-buttons">
              {!isFirstStep && (
                <button
                  className="guided-tour-btn guided-tour-btn-secondary"
                  onClick={previousStep}
                >
                  <ChevronLeftIcon size={16} />
                  Back
                </button>
              )}
              <button
                className="guided-tour-btn guided-tour-btn-primary"
                onClick={isLastStep ? finishTour : nextStep}
              >
                {isLastStep ? 'Finish' : 'Next'}
                {!isLastStep && <ChevronRightIcon size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default GuidedTour
