import React, { useState } from 'react'
import { 
  HelpIcon, 
  MailIcon, 
  BookIcon, 
  BugIcon, 
  CheckIcon, 
  XIcon,
  DashboardIcon,
  CalendarIcon,
  PaymentIcon,
  ScissorsIcon,
  UsersIcon,
  UserIcon,
  DollarIcon,
  ReceiptIcon,
  ChartIcon,
  SettingsIcon,
  TourIcon
} from './icons/Icons'
import { useNotification } from '../context/NotificationContext'
import { useGuidedTour } from '../context/GuidedTourContext'
import { playSoundIfEnabled } from '../services/soundService'
import '../styles/HelpSupport.css'
import '../styles/GlobalEnterprise.css'
import '../styles/GuidedTour.css'

function HelpSupport() {
  const { success, error } = useNotification()
  const { startTour } = useGuidedTour()
  const [activeTab, setActiveTab] = useState('guide')
  const [bugReport, setBugReport] = useState({
    title: '',
    description: '',
    steps: '',
    priority: 'medium',
    email: '',
  })
  const [showBugForm, setShowBugForm] = useState(false)

  const handleBugSubmit = (e) => {
    e.preventDefault()
    
    if (!bugReport.title || !bugReport.description) {
      error('Please fill in title and description')
      return
    }

    playSoundIfEnabled('create')
    
    // In production, this would send to backend
    console.log('Bug Report:', bugReport)
    
    success('Bug report submitted successfully! We will review it soon.')
    setBugReport({
      title: '',
      description: '',
      steps: '',
      priority: 'medium',
      email: '',
    })
    setShowBugForm(false)
  }

  const guides = [
    {
      id: 'dashboard',
      title: 'Dashboard Overview',
      icon: ChartIcon,
      content: `
        <h4>Understanding Your Dashboard</h4>
        <p>The dashboard provides a comprehensive overview of your salon's performance:</p>
        <ul>
          <li><strong>Revenue Statistics:</strong> View daily, weekly, and monthly earnings</li>
          <li><strong>Appointment Summary:</strong> Track upcoming and completed appointments</li>
          <li><strong>Staff Performance:</strong> Monitor staff productivity and earnings</li>
          <li><strong>Quick Actions:</strong> Access frequently used features quickly</li>
        </ul>
      `
    },
    {
      id: 'appointments',
      title: 'Managing Appointments',
      icon: CalendarIcon,
      content: `
        <h4>Creating and Managing Appointments</h4>
        <ol>
          <li>Click on <strong>"Appointments"</strong> in the sidebar</li>
          <li>Click <strong>"New Appointment"</strong> button</li>
          <li>Fill in customer details (name, phone, date, time, service, staff)</li>
          <li>Select appointment status (Pending, Confirmed, Completed, Cancelled)</li>
          <li>Click <strong>"Save"</strong> to create the appointment</li>
        </ol>
        <p><strong>Tips:</strong></p>
        <ul>
          <li>Appointments can be edited or deleted by clicking the respective icons</li>
          <li>SMS notifications are automatically sent when creating/updating appointments</li>
          <li>Use filters to view appointments by date or status</li>
        </ul>
      `
    },
    {
      id: 'pos',
      title: 'POS Billing System',
      icon: PaymentIcon,
      content: `
        <h4>Processing Payments</h4>
        <ol>
          <li>Navigate to <strong>"POS Billing"</strong> from the sidebar</li>
          <li>Select services from the service grid</li>
          <li>Choose the staff member who performed the service</li>
          <li>Enter customer details (name and phone)</li>
          <li>Apply discounts or taxes if needed</li>
          <li>Click <strong>"Complete Payment"</strong> to finalize</li>
        </ol>
        <p><strong>Features:</strong></p>
        <ul>
          <li>Add multiple services to a single transaction</li>
          <li>Calculate discounts as percentage</li>
          <li>Apply tax calculations</li>
          <li>View payment summary before completing</li>
        </ul>
      `
    },
    {
      id: 'services',
      title: 'Service Management',
      icon: ScissorsIcon,
      content: `
        <h4>Adding and Managing Services</h4>
        <ol>
          <li>Go to <strong>"Services"</strong> page</li>
          <li>Click <strong>"Add Service"</strong> button</li>
          <li>Enter service name, price, and category</li>
          <li>Click <strong>"Save"</strong> to add the service</li>
        </ol>
        <p><strong>Service Categories:</strong></p>
        <ul>
          <li>Hair - Haircut, styling, coloring</li>
          <li>Beard - Beard trim, shaving</li>
          <li>Facial - Facial treatments</li>
          <li>Spa - Spa and wellness services</li>
        </ul>
        <p>You can edit or delete services anytime by clicking the action buttons.</p>
      `
    },
    {
      id: 'staff',
      title: 'Staff Management',
      icon: UsersIcon,
      content: `
        <h4>Managing Staff Members</h4>
        <ol>
          <li>Navigate to <strong>"Staff"</strong> page</li>
          <li>Click <strong>"Add Staff"</strong> to add a new member</li>
          <li>Fill in details: Name, Phone, Email, Role, NIC, Address</li>
          <li>Save the staff member</li>
        </ol>
        <p><strong>Staff Roles:</strong></p>
        <ul>
          <li>Senior Stylist - Experienced staff with higher commission</li>
          <li>Stylist - Regular staff member</li>
          <li>Junior Stylist - Entry-level staff</li>
        </ul>
        <p><strong>Salary Calculation:</strong></p>
        <p>The system uses a 50-50 commission model where staff receives 50% of service value and salon owner receives 50%.</p>
      `
    },
    {
      id: 'transactions',
      title: 'Transaction Tracking',
      icon: ReceiptIcon,
      content: `
        <h4>Tracking Income and Expenses</h4>
        <ol>
          <li>Go to <strong>"Transactions"</strong> page</li>
          <li>View summary cards showing Total Income, Total Expenses, and Net Amount</li>
          <li>Use filters to search by date range, staff, customer, or transaction type</li>
          <li>Edit or delete transactions using the action buttons</li>
        </ol>
        <p><strong>Transaction Types:</strong></p>
        <ul>
          <li><strong>Income:</strong> Service payments from customers</li>
          <li><strong>Expenses:</strong> Salon operational costs</li>
        </ul>
        <p><strong>Filtering:</strong> Use the search and filter options to find specific transactions quickly.</p>
      `
    },
    {
      id: 'salary',
      title: 'Salary Calculator',
      icon: DollarIcon,
      content: `
        <h4>Calculating Staff Salaries</h4>
        <ol>
          <li>Navigate to <strong>"Salary Calculator"</strong></li>
          <li>Select the staff member</li>
          <li>Choose date range (start date and end date)</li>
          <li>Click <strong>"Calculate Salary"</strong></li>
        </ol>
        <p><strong>Salary Model:</strong></p>
        <ul>
          <li>50% commission for staff on all services performed</li>
          <li>50% revenue share for salon owner</li>
          <li>No fixed base salary - purely commission-based</li>
        </ul>
        <p><strong>For Staff:</strong> Staff members can calculate their own salary by selecting their name and date range.</p>
      `
    },
    {
      id: 'customers',
      title: 'Customer Management',
      icon: UserIcon,
      content: `
        <h4>Managing Customer Profiles</h4>
        <ol>
          <li>Go to <strong>"Customers"</strong> page</li>
          <li>View all customers in the list</li>
          <li>Click on a customer to view detailed information</li>
          <li>View service history for each customer</li>
        </ol>
        <p><strong>Customer Information:</strong></p>
        <ul>
          <li>Total visits and spending</li>
          <li>Loyalty points (1 point per Rs. 500 spent)</li>
          <li>Last visit date</li>
          <li>Complete service history</li>
        </ul>
      `
    },
    {
      id: 'settings',
      title: 'System Settings',
      icon: SettingsIcon,
      content: `
        <h4>Configuring System Settings</h4>
        <p><strong>Appearance:</strong></p>
        <ul>
          <li>Toggle between Light and Dark mode</li>
        </ul>
        <p><strong>Notifications:</strong></p>
        <ul>
          <li>Enable/disable notifications</li>
          <li>Configure email notifications</li>
          <li>Configure SMS notifications</li>
        </ul>
        <p><strong>General:</strong></p>
        <ul>
          <li>Auto Save - Automatically save changes</li>
          <li>Compact Mode - Reduce spacing for more content</li>
          <li>Sound Effects - Enable/disable action sounds</li>
          <li>Animations - Enable/disable UI animations</li>
        </ul>
        <p><strong>Date & Time:</strong></p>
        <ul>
          <li>Choose date format (MM/DD/YYYY, DD/MM/YYYY, etc.)</li>
          <li>Select 12-hour or 24-hour time format</li>
        </ul>
      `
    },
  ]

  return (
    <div className="help-support">
      <div className="page-header-section">
        <h1 className="page-title">Help & Support</h1>
        <p className="page-subtitle">Get help, support, and learn how to use the system.</p>
      </div>
      <div className="page-header-actions">
        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              playSoundIfEnabled('click')
              startTour()
            }}
          >
            <TourIcon size={16} style={{ marginRight: '8px' }} />
            Guided Tour
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              playSoundIfEnabled('click')
              setShowBugForm(true)
              setActiveTab('bug')
            }}
          >
            <BugIcon size={16} style={{ marginRight: '8px' }} />
            Report a Bug
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="help-tabs">
        <button
          className={`help-tab ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => {
            playSoundIfEnabled('click')
            setActiveTab('guide')
            setShowBugForm(false)
          }}
        >
          <BookIcon size={18} style={{ marginRight: '8px' }} />
          User Guide
        </button>
        <button
          className={`help-tab ${activeTab === 'bug' ? 'active' : ''}`}
          onClick={() => {
            playSoundIfEnabled('click')
            setActiveTab('bug')
            setShowBugForm(true)
          }}
        >
          <BugIcon size={18} style={{ marginRight: '8px' }} />
          Report Bug
        </button>
        <button
          className={`help-tab ${activeTab === 'faq' ? 'active' : ''}`}
          onClick={() => {
            playSoundIfEnabled('click')
            setActiveTab('faq')
            setShowBugForm(false)
          }}
        >
          <HelpIcon size={18} style={{ marginRight: '8px' }} />
          FAQ
        </button>
      </div>

      {/* Content Area */}
      <div className="help-content">
        {activeTab === 'guide' && (
          <div className="guide-section">
            <div className="guides-grid">
              {guides.map(guide => {
                const IconComponent = guide.icon
                return (
                  <div key={guide.id} className="guide-card card">
                    <div className="guide-card-header">
                      <div className="guide-icon">
                        <IconComponent size={32} />
                      </div>
                      <h3 className="guide-title">{guide.title}</h3>
                    </div>
                    <div 
                      className="guide-content"
                      dangerouslySetInnerHTML={{ __html: guide.content }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'bug' && (
          <div className="bug-section">
            {showBugForm ? (
              <div className="card form-card">
                <div className="card-header">
                  <h3 className="card-title">Report a Bug</h3>
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => {
                      playSoundIfEnabled('click')
                      setShowBugForm(false)
                    }}
                  >
                    <XIcon size={18} />
                  </button>
                </div>
                <form onSubmit={handleBugSubmit} className="card-body">
                  <div className="form-group">
                    <label className="form-label">Bug Title *</label>
                    <input
                      type="text"
                      className="input"
                      value={bugReport.title}
                      onChange={(e) => setBugReport({ ...bugReport, title: e.target.value })}
                      placeholder="Brief description of the issue"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="input"
                      rows="5"
                      value={bugReport.description}
                      onChange={(e) => setBugReport({ ...bugReport, description: e.target.value })}
                      placeholder="Describe the bug in detail..."
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Steps to Reproduce</label>
                    <textarea
                      className="input"
                      rows="4"
                      value={bugReport.steps}
                      onChange={(e) => setBugReport({ ...bugReport, steps: e.target.value })}
                      placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..."
                    />
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Priority</label>
                      <select
                        className="input"
                        value={bugReport.priority}
                        onChange={(e) => setBugReport({ ...bugReport, priority: e.target.value })}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Your Email (Optional)</label>
                      <input
                        type="email"
                        className="input"
                        value={bugReport.email}
                        onChange={(e) => setBugReport({ ...bugReport, email: e.target.value })}
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        playSoundIfEnabled('click')
                        setShowBugForm(false)
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Submit Bug Report
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="card">
                <div className="card-body">
                  <div className="empty-state">
                    <BugIcon size={64} style={{ opacity: 0.5, marginBottom: '16px' }} />
                    <h3>Report a Bug</h3>
                    <p>Found an issue? Help us improve by reporting it.</p>
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        playSoundIfEnabled('click')
                        setShowBugForm(true)
                      }}
                    >
                      Report Bug
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="faq-section">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Frequently Asked Questions</h3>
              </div>
              <div className="card-body">
                <div className="faq-list">
                  <div className="faq-item">
                    <h4 className="faq-question">How do I change my password?</h4>
                    <p className="faq-answer">
                      Go to <strong>User Management</strong> page, select your account, and click <strong>"Change Password"</strong>. 
                      Enter your current password and new password to update it.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">How does the salary calculation work?</h4>
                    <p className="faq-answer">
                      The system uses a 50-50 commission model. Staff members receive 50% of the service value, 
                      and the salon owner receives 50%. There is no fixed base salary - all earnings are commission-based.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">Can I edit or delete transactions?</h4>
                    <p className="faq-answer">
                      Yes, you can edit or delete both income and expense transactions. Go to the <strong>Transactions</strong> page, 
                      click the edit icon to modify, or the delete icon to remove a transaction.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">How do I send SMS notifications?</h4>
                    <p className="faq-answer">
                      SMS notifications are automatically sent when creating or updating appointments. 
                      You can also manually send SMS from the <strong>SMS Send</strong> page.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">How are loyalty points calculated?</h4>
                    <p className="faq-answer">
                      Customers earn 1 loyalty point for every Rs. 500 spent. Points are automatically calculated 
                      and displayed in the customer profile.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">Can I customize the date and time format?</h4>
                    <p className="faq-answer">
                      Yes, go to <strong>Settings</strong> and navigate to the <strong>Date & Time</strong> section. 
                      You can choose from multiple date formats and select between 12-hour or 24-hour time format.
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">How do I filter transactions?</h4>
                    <p className="faq-answer">
                      On the <strong>Transactions</strong> page, use the filter section to search by date range, 
                      staff name, customer name, customer phone number, or transaction type (income/expense).
                    </p>
                  </div>

                  <div className="faq-item">
                    <h4 className="faq-question">What happens if I disable notifications?</h4>
                    <p className="faq-answer">
                      When notifications are disabled in Settings, you won't receive any notification popups for actions. 
                      The system will still function normally, but without visual feedback notifications.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default HelpSupport
