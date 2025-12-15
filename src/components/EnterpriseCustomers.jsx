import React, { useState, useEffect } from 'react'
import { XIcon } from './icons/Icons'
import '../styles/CustomersEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseCustomers() {
  const [customers, setCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = () => {
    setCustomers([
      {
        id: 1,
        name: 'John Doe',
        phone: '0771234567',
        email: 'john@example.com',
        totalVisits: 12,
        totalSpent: 6000,
        lastVisit: '2024-07-10',
        loyaltyPoints: 120,
      },
      {
        id: 2,
        name: 'Jane Smith',
        phone: '0772345678',
        email: 'jane@example.com',
        totalVisits: 8,
        totalSpent: 4000,
        lastVisit: '2024-07-12',
        loyaltyPoints: 80,
      },
      {
        id: 3,
        name: 'Bob Johnson',
        phone: '0773456789',
        email: 'bob@example.com',
        totalVisits: 5,
        totalSpent: 2500,
        lastVisit: '2024-07-08',
        loyaltyPoints: 50,
      },
    ])
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
                <button className="btn btn-secondary">View History</button>
                <button className="btn btn-primary">Edit Profile</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EnterpriseCustomers

