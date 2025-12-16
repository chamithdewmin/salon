import React, { useState, useEffect } from 'react'
import { XIcon } from './icons/Icons'
import '../styles/CustomersEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseCustomers() {
  const [customers, setCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [showHistoryPopup, setShowHistoryPopup] = useState(false)
  const [customerHistory, setCustomerHistory] = useState([])
  const [historyCustomer, setHistoryCustomer] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = () => {
    const customersData = [
      {
        id: 1,
        name: 'John Doe',
        phone: '0771234567',
        email: 'john@example.com',
        totalVisits: 12,
        totalSpent: 6000,
        lastVisit: '2024-07-10',
      },
      {
        id: 2,
        name: 'Jane Smith',
        phone: '0772345678',
        email: 'jane@example.com',
        totalVisits: 8,
        totalSpent: 4000,
        lastVisit: '2024-07-12',
      },
      {
        id: 3,
        name: 'Bob Johnson',
        phone: '0773456789',
        email: 'bob@example.com',
        totalVisits: 5,
        totalSpent: 2500,
        lastVisit: '2024-07-08',
      },
    ]
    
    // Calculate loyalty points: 1 point per Rs. 500
    const customersWithPoints = customersData.map(customer => ({
      ...customer,
      loyaltyPoints: Math.floor(customer.totalSpent / 500)
    }))
    
    setCustomers(customersWithPoints)
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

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

  return (
    <div className="customers-enterprise">
      <div className="page-header-actions">
        <div>
          <h2 className="page-title">Customers</h2>
          <p className="page-subtitle">Manage customer profiles and loyalty programs</p>
        </div>
        <div className="header-search">
          <input
            type="text"
            className="input"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="customers-layout">
        <div className="customers-list-card card">
          <div className="card-header">
            <h3 className="card-title">All Customers</h3>
            <span className="card-subtitle">{filteredCustomers.length} customers</span>
          </div>
          <div className="card-body">
            <div className="customers-list">
              {filteredCustomers.map(customer => (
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
              ))}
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
                <button className="btn btn-primary">Edit Profile</button>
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

