import React, { useState, useEffect } from 'react'
import { customersAPI } from '../services/api'
import '../styles/LoyaltyCustomers.css'

function LoyaltyCustomers() {
  const [customers, setCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      // Mock data - replace with actual API call
      // const data = await customersAPI.getAll()
      // setCustomers(data)
      setCustomers([])
    } catch (error) {
      alert('Error loading customers: ' + error.message)
    }
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  )

  return (
    <div className="loyalty-customers-container">
      <h2 className="page-title">Loyalty Customers</h2>

      <div className="customers-content">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="btn-refresh" onClick={loadCustomers}>
            Refresh
          </button>
        </div>

        <div className="customers-list">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Total Spent (Rs.)</th>
                <th>Discount</th>
                <th>Service Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#999' }}>
                    No customers found
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => (
                  <tr key={customer.id}>
                    <td>{customer.id}</td>
                    <td>{customer.name}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.totalSpent.toFixed(2)}</td>
                    <td>{customer.hasDiscount ? 'Yes' : 'No'}</td>
                    <td>{customer.serviceType || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default LoyaltyCustomers

