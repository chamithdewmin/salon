import React, { useState } from 'react'
import { XIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import '../styles/POSEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterprisePOS() {
  const { success, error, info } = useNotification()
  const [selectedServices, setSelectedServices] = useState([])
  const [selectedStaff, setSelectedStaff] = useState('')
  const [customer, setCustomer] = useState({ name: '', phone: '' })
  const [discount, setDiscount] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)

  const services = [
    { id: 1, name: 'Haircut', price: 500, category: 'Hair' },
    { id: 2, name: 'Beard Trim', price: 300, category: 'Beard' },
    { id: 3, name: 'Hair Wash', price: 200, category: 'Hair' },
    { id: 4, name: 'Styling', price: 800, category: 'Hair' },
    { id: 5, name: 'Facial', price: 1200, category: 'Facial' },
    { id: 6, name: 'Spa Treatment', price: 2000, category: 'Spa' },
  ]

  const staff = [
    { id: 1, name: 'John Doe', role: 'Senior Stylist' },
    { id: 2, name: 'Jane Smith', role: 'Stylist' },
    { id: 3, name: 'Bob Johnson', role: 'Junior Stylist' },
  ]

  const addService = (service) => {
    // Check if service is already in cart by name (since we want to prevent duplicates)
    const isAlreadyAdded = selectedServices.some(s => s.name === service.name)
    
    if (isAlreadyAdded) {
      error(`${service.name} is already in the cart`)
      playSoundIfEnabled('click')
      return
    }
    
    playSoundIfEnabled('click')
    // Use a unique ID for cart items (combine service id with timestamp to ensure uniqueness)
    setSelectedServices([...selectedServices, { ...service, cartId: Date.now() }])
    success(`${service.name} added to cart`)
  }

  const removeService = (cartId) => {
    playSoundIfEnabled('click')
    const service = selectedServices.find(s => s.cartId === cartId)
    setSelectedServices(selectedServices.filter(s => s.cartId !== cartId))
    if (service) {
      info(`${service.name} removed from cart`)
    }
  }

  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const discountAmount = (subtotal * discount) / 100
  const total = subtotal - discountAmount

  return (
    <div className="pos-container">
      <div className="pos-layout">
        {/* Left Panel - Service Selection */}
        <div className="pos-left-panel">
          <div className="pos-section">
            <h3 className="pos-section-title">Select Services</h3>
            <div className="service-categories">
              <button className="category-btn active">All</button>
              <button className="category-btn">Hair</button>
              <button className="category-btn">Beard</button>
              <button className="category-btn">Facial</button>
              <button className="category-btn">Spa</button>
            </div>
            <div className="service-grid">
              {services.map(service => (
                <div
                  key={service.id}
                  className="service-card"
                  onClick={() => addService(service)}
                >
                  <div className="service-name">{service.name}</div>
                  <div className="service-price">Rs. {service.price}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="pos-section">
            <h3 className="pos-section-title">Select Staff</h3>
            <div className="staff-list">
              {staff.map(s => (
                <div
                  key={s.id}
                  className={`staff-card ${selectedStaff === s.id ? 'selected' : ''}`}
                  onClick={() => setSelectedStaff(s.id)}
                >
                  <div className="staff-avatar">{s.name.charAt(0)}</div>
                  <div className="staff-info">
                    <div className="staff-name">{s.name}</div>
                    <div className="staff-role">{s.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Cart & Customer */}
        <div className="pos-right-panel">
          <div className="pos-section">
            <h3 className="pos-section-title">Customer</h3>
            <div className="customer-form">
              <input
                type="text"
                className="input"
                placeholder="Customer name"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              />
              <input
                type="text"
                className="input"
                placeholder="Phone number"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              />
              {customer.name && (
                <div className="customer-preview">
                  <div className="customer-avatar">{customer.name.charAt(0)}</div>
                  <div className="customer-details">
                    <div className="customer-name">{customer.name}</div>
                    <div className="customer-phone">{customer.phone}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pos-section">
            <h3 className="pos-section-title">Selected Services</h3>
            <div className="cart-items">
              {selectedServices.length === 0 ? (
                <div className="empty-cart">No services selected</div>
              ) : (
                selectedServices.map(service => (
                  <div key={service.cartId || service.id} className="cart-item">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{service.name}</div>
                      <div className="cart-item-price">Rs. {service.price}</div>
                    </div>
                    <button
                      className="cart-item-remove"
                      onClick={() => removeService(service.cartId || service.id)}
                    >
                      <XIcon size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pos-section">
            <div className="price-breakdown">
              <div className="price-row">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="price-row">
                <span>Discount</span>
                <div className="price-input-group">
                  <input
                    type="number"
                    className="input input-sm"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                  <span>%</span>
                </div>
                <span className="price-amount">-Rs. {discountAmount.toLocaleString()}</span>
              </div>
              <div className="price-row price-row-total">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <button 
            className={`btn btn-primary btn-lg pos-complete-btn ${isProcessing ? 'btn-loading' : ''}`}
            disabled={
              selectedServices.length === 0 || 
              !selectedStaff || 
              !customer.name || 
              !customer.phone || 
              isProcessing
            }
            onClick={async () => {
              // Validation
              if (selectedServices.length === 0) {
                error('Please select at least one service')
                return
              }
              
              if (!selectedStaff) {
                error('Please select a staff member')
                return
              }

              if (!customer.name || !customer.phone) {
                error('Please fill in customer details')
                return
              }

              // Phone validation
              if (!/^0\d{9}$/.test(customer.phone.replace(/\s+/g, ''))) {
                error('Please enter a valid phone number (e.g., 0771234567)')
                return
              }

              setIsProcessing(true)
              playSoundIfEnabled('create')
              
              // Simulate API call
              setTimeout(() => {
                success(`Payment completed! Total: Rs. ${total.toLocaleString()}`)
                // Reset form
                setSelectedServices([])
                setSelectedStaff('')
                setCustomer({ name: '', phone: '' })
                setDiscount(0)
                setIsProcessing(false)
              }, 1000)
            }}
          >
            {isProcessing ? 'Processing...' : `Complete Payment - Rs. ${total.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EnterprisePOS

