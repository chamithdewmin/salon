import React, { useState, useEffect } from 'react'
import { XIcon, SearchIcon, RefreshIcon, DownloadIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import ConfirmationModal from './ConfirmationModal'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'
import '../styles/CustomersEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseCustomers() {
  const { success, error, info } = useNotification()
  const [customers, setCustomers] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [showHistoryPopup, setShowHistoryPopup] = useState(false)
  const [customerHistory, setCustomerHistory] = useState([])
  const [historyCustomer, setHistoryCustomer] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, customerId: null, customer: null })
  const [formErrors, setFormErrors] = useState({})
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  })

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      setLoading(true)
      const { customersAPI } = await import('../services/api')
      const response = await customersAPI.getAll(searchQuery)
      
      console.log('Customers API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Customers Data:', data)
        const customersData = Array.isArray(data) ? data.map(customer => ({
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email || '',
          address: customer.address || '',
          loyaltyPoints: customer.loyalty_points || 0,
          totalVisits: customer.total_visits || 0,
          totalSpent: parseFloat(customer.total_spent || 0),
          lastVisit: customer.last_visit || '',
        })) : []
        console.log('Processed Customers Data:', customersData)
        setCustomers(customersData)
      } else {
        console.warn('Customers API returned unsuccessful response:', response)
        setCustomers([])
      }
    } catch (err) {
      console.error('Error loading customers:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load customers: ' + (err.message || 'Unknown error'))
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      filterCustomers()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, customers])

  const filterCustomers = () => {
    if (!searchQuery.trim()) {
      setFilteredCustomers(customers)
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const filtered = customers.filter(customer =>
      customer.name.toLowerCase().includes(query) ||
      customer.phone.includes(query)
    )
    setFilteredCustomers(filtered)
  }

  // Form validation
  const validateForm = () => {
    const errors = {}
    if (!formData.name.trim()) {
      errors.name = 'Name is required'
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required'
    } else if (!/^0\d{9}$/.test(formData.phone.replace(/\s+/g, ''))) {
      errors.phone = 'Please enter a valid phone number (e.g., 0771234567)'
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      error('Please fill in all required fields correctly')
      return
    }
    
    try {
      const { customersAPI } = await import('../services/api')
      
      if (editingId) {
        const response = await customersAPI.update(editingId, formData)
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Customer "${formData.name}" updated successfully!`)
          loadCustomers()
        }
      } else {
        const response = await customersAPI.add(formData)
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Customer "${formData.name}" added successfully!`)
          loadCustomers()
        }
      }

      setFormData({ name: '', phone: '', email: '' })
      setShowForm(false)
      setEditingId(null)
    } catch (err) {
      console.error('Error saving customer:', err)
      error(err.message || 'Failed to save customer. Please check console for details.')
    }
  }

  const handleEdit = (customer) => {
    playSoundIfEnabled('click')
    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
    })
    setEditingId(customer.id)
    setShowForm(true)
    setSelectedCustomer(null)
    info(`Editing customer: ${customer.name}`)
  }

  const handleDelete = (id) => {
    const customer = customers.find(c => c.id === id)
    setDeleteModal({
      isOpen: true,
      customerId: id,
      customer: customer
    })
  }

  const confirmDelete = async () => {
    const { customerId, customer } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { customersAPI } = await import('../services/api')
      const response = await customersAPI.delete(customerId)
      
      if (response.success) {
        if (selectedCustomer?.id === customerId) {
          setSelectedCustomer(null)
        }
        success(`Customer "${customer?.name}" deleted successfully`)
        loadCustomers()
      }
    } catch (err) {
      console.error('Error deleting customer:', err)
      error('Failed to delete customer')
    } finally {
      setDeleteModal({ isOpen: false, customerId: null, customer: null })
    }
  }


  const loadCustomerHistory = (customerId) => {
    // Mock service history data - in production, this would come from API
    const historyData = {
      1: [
        { id: 1, date: '2024-07-15', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 2, date: '2024-07-10', service: 'Beard Trim', staff: 'Jane Doe', amount: 300, status: 'completed' },
        { id: 3, date: '2024-07-05', service: 'Facial', staff: 'John Smith', amount: 1200, status: 'completed' },
        { id: 4, date: '2024-07-01', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 5, date: '2024-06-25', service: 'Styling', staff: 'Jane Doe', amount: 800, status: 'completed' },
        { id: 6, date: '2024-06-20', service: 'Hair Wash', staff: 'John Smith', amount: 200, status: 'completed' },
        { id: 7, date: '2024-06-15', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 8, date: '2024-06-10', service: 'Beard Trim', staff: 'Jane Doe', amount: 300, status: 'completed' },
        { id: 9, date: '2024-06-05', service: 'Facial', staff: 'John Smith', amount: 1200, status: 'completed' },
        { id: 10, date: '2024-06-01', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 11, date: '2024-05-25', service: 'Styling', staff: 'Jane Doe', amount: 800, status: 'completed' },
        { id: 12, date: '2024-05-20', service: 'Hair Wash', staff: 'John Smith', amount: 200, status: 'completed' },
      ],
      2: [
        { id: 1, date: '2024-07-12', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 2, date: '2024-07-08', service: 'Beard Trim', staff: 'Jane Doe', amount: 300, status: 'completed' },
        { id: 3, date: '2024-07-03', service: 'Facial', staff: 'John Smith', amount: 1200, status: 'completed' },
        { id: 4, date: '2024-06-28', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 5, date: '2024-06-22', service: 'Styling', staff: 'Jane Doe', amount: 800, status: 'completed' },
        { id: 6, date: '2024-06-18', service: 'Hair Wash', staff: 'John Smith', amount: 200, status: 'completed' },
        { id: 7, date: '2024-06-12', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 8, date: '2024-06-05', service: 'Beard Trim', staff: 'Jane Doe', amount: 300, status: 'completed' },
      ],
      3: [
        { id: 1, date: '2024-07-08', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 2, date: '2024-07-03', service: 'Beard Trim', staff: 'Jane Doe', amount: 300, status: 'completed' },
        { id: 3, date: '2024-06-28', service: 'Facial', staff: 'John Smith', amount: 1200, status: 'completed' },
        { id: 4, date: '2024-06-22', service: 'Haircut', staff: 'John Smith', amount: 500, status: 'completed' },
        { id: 5, date: '2024-06-15', service: 'Styling', staff: 'Jane Doe', amount: 800, status: 'completed' },
      ],
    }
    return historyData[customerId] || []
  }

  // Calculate loyalty points: 1 point per Rs. 500
  const calculateLoyaltyPoints = (totalSpent) => {
    return Math.floor(totalSpent / 500)
  }

  const handleViewHistory = (customer) => {
    const history = loadCustomerHistory(customer.id)
    setCustomerHistory(history)
    setHistoryCustomer(customer) // Store which customer's history we're showing
    setShowHistoryPopup(true)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  const handleRefresh = () => {
    playSoundIfEnabled('click')
    loadCustomers()
    setSearchQuery('')
    setSelectedCustomer(null)
    success('Customers list refreshed')
  }

  const handleExportCSV = () => {
    if (filteredCustomers.length === 0) {
      info('No customers to export')
      return
    }

    playSoundIfEnabled('click')
    
    // Create CSV content
    const headers = ['Name', 'Phone', 'Email', 'Total Visits', 'Total Spent (Rs.)', 'Loyalty Points', 'Last Visit']
    const rows = filteredCustomers.map(customer => [
      customer.name,
      customer.phone,
      customer.email || '',
      customer.totalVisits,
      customer.totalSpent.toLocaleString(),
      customer.loyaltyPoints,
      customer.lastVisit || ''
    ])

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    // Create and download file
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Customers_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    success('Customers exported successfully!')
  }

  const handleExportExcel = () => {
    if (!customerHistory || customerHistory.length === 0) {
      info('No data to export')
      return
    }

    playSoundIfEnabled('click')
    
    // Create CSV content
    const headers = ['Date', 'Service', 'Staff', 'Amount (Rs.)', 'Status']
    const rows = customerHistory.map(item => [
      formatDate(item.date),
      item.service,
      item.staff,
      item.amount.toLocaleString(),
      item.status
    ])

    // Add total row
    const totalAmount = customerHistory.reduce((sum, item) => sum + item.amount, 0)
    rows.push(['', '', 'Total Spent:', totalAmount.toLocaleString(), ''])

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    // Create and download file
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Service_History_${historyCustomer.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    success('Service history exported successfully!')
  }

  return (
    <div className="customers-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Customers</h1>
        <p className="page-subtitle">View customer information, history, and loyalty points.</p>
      </div>
      {/* Search Bar */}
      <div className="page-header-actions" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="search-container">
          <SearchIcon className="search-icon" size={16} />
          <input
            type="text"
            className="input search-input"
            placeholder="Search by name & date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              title="Clear search"
            >
              <XIcon size={16} />
            </button>
          )}
        </div>
        <div className="action-buttons-group">
          <button 
            className="btn btn-secondary"
            onClick={handleRefresh}
            title="Refresh customers list"
          >
            <RefreshIcon size={16} />
            Refresh
          </button>
          <button 
            className="btn btn-secondary"
            onClick={handleExportCSV}
            title="Export customers to CSV"
          >
            <DownloadIcon size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Edit Form */}
      {showForm && (
        <div className="card form-card" style={{ marginBottom: 'var(--spacing-lg)' }}>
          <div className="card-header">
            <h3 className="card-title">{editingId ? 'Edit Customer' : 'Add New Customer'}</h3>
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                setShowForm(false)
                setFormData({ name: '', phone: '', email: '' })
                setEditingId(null)
              }}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Customer Name</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Enter customer name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  placeholder="Enter phone number"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email (optional)"
                />
              </div>
            </div>
            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => {
                  setShowForm(false)
                  setFormData({ name: '', phone: '', email: '' })
                  setEditingId(null)
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Create'} Customer
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="customers-layout">
        <div className="customers-list-card card">
          <div className="card-header">
            <h3 className="card-title">All Customers</h3>
            <span className="card-subtitle">
              {filteredCustomers.length} {searchQuery ? 'filtered' : 'total'} customers
            </span>
          </div>
          <div className="card-body">
            <div className="customers-list">
              {filteredCustomers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                  {searchQuery ? 'No customers found matching your search.' : 'No customers found.'}
                </div>
              ) : (
                filteredCustomers.map(customer => (
                <div
                  key={customer.id}
                  className={`customer-item ${selectedCustomer?.id === customer.id ? 'selected' : ''}`}
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <div className="customer-avatar">
                    {customer.name.charAt(0)}
                  </div>
                  <div className="customer-info">
                    <div className="customer-name">{customer.name}</div>
                    <div className="customer-meta">
                      <span>{customer.phone}</span>
                      <span>•</span>
                      <span>{customer.totalVisits} visits</span>
                    </div>
                  </div>
                  <div className="customer-loyalty">
                    <div className="loyalty-points">{customer.loyaltyPoints} pts</div>
                  </div>
                </div>
                ))
              )}
            </div>
          </div>
        </div>

        {selectedCustomer && (
          <div className="customer-details-card card">
            <div className="card-header">
              <h3 className="card-title">Customer Details</h3>
            <button
              className="btn-ghost btn-sm"
              onClick={() => setSelectedCustomer(null)}
            >
              <XIcon size={18} />
            </button>
            </div>
            <div className="card-body">
              <div className="customer-details-header">
                <div className="customer-avatar-large">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div>
                  <h4 className="customer-details-name">{selectedCustomer.name}</h4>
                  <p className="customer-details-role">Loyalty Member</p>
                </div>
              </div>

              <div className="details-section">
                <div className="detail-item">
                  <span className="detail-label">Phone</span>
                  <span className="detail-value">{selectedCustomer.phone}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Email</span>
                  <span className="detail-value">{selectedCustomer.email}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Visits</span>
                  <span className="detail-value">{selectedCustomer.totalVisits}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Spent</span>
                  <span className="detail-value">Rs. {selectedCustomer.totalSpent.toLocaleString()}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Last Visit</span>
                  <span className="detail-value">{selectedCustomer.lastVisit}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Loyalty Points</span>
                  <span className="detail-value">{selectedCustomer.loyaltyPoints}</span>
                </div>
              </div>

              <div className="details-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleViewHistory(selectedCustomer)}
                >
                  View History
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    handleEdit(selectedCustomer)
                    setSelectedCustomer(null)
                  }}
                >
                  Edit
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => {
                    handleDelete(selectedCustomer.id)
                    setSelectedCustomer(null)
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Customer History Popup */}
      {showHistoryPopup && historyCustomer && (
        <div className="history-popup-overlay" onClick={() => {
          setShowHistoryPopup(false)
          setHistoryCustomer(null)
        }}>
          <div className="history-popup" onClick={(e) => e.stopPropagation()}>
            <div className="history-popup-header">
              <div>
                <h3 className="history-popup-title">Service History</h3>
                <p className="history-popup-subtitle">
                  {historyCustomer.name} - {customerHistory.length} services
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleExportExcel}
                  title="Export to Excel"
                >
                  Export Excel
                </button>
                <button
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    setShowHistoryPopup(false)
                    setHistoryCustomer(null)
                  }}
                >
                  <XIcon size={20} />
                </button>
              </div>
            </div>
            <div className="history-popup-body">
              {customerHistory.length > 0 ? (
                <div className="history-table-container">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Service</th>
                        <th>Staff</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerHistory.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDate(item.date)}</td>
                          <td>
                            <span className="service-badge">{item.service}</span>
                          </td>
                          <td>{item.staff}</td>
                          <td className="amount-cell">Rs. {item.amount.toLocaleString()}</td>
                          <td>
                            <span className={`status-badge status-${item.status}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="3" className="total-label">
                          <strong>Total Spent:</strong>
                        </td>
                        <td colSpan="2" className="total-amount">
                          <strong>Rs. {customerHistory.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}</strong>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="empty-history">
                  <p>No service history available for this customer.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EnterpriseCustomers

