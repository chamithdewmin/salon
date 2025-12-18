import React, { useState, useEffect } from 'react'
import { XIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import LoadingSpinner from './LoadingSpinner'
import '../styles/POSEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterprisePOS() {
  const { success, error, info } = useNotification()
  const [selectedServices, setSelectedServices] = useState([])
  const [selectedStaff, setSelectedStaff] = useState('')
  const [customer, setCustomer] = useState({ name: '', phone: '' })
  const [discount, setDiscount] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Database-loaded data
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Load staff and services from database
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const { staffAPI, servicesAPI } = await import('../services/api')
      
      // Load staff and services in parallel
      const [staffResponse, servicesResponse] = await Promise.all([
        staffAPI.getAll(),
        servicesAPI.getAll()
      ])
      
      console.log('POS Staff API Response:', staffResponse)
      console.log('POS Services API Response:', servicesResponse)
      
      // Process staff data
      if (staffResponse && staffResponse.success) {
        const staffData = staffResponse.data || []
        const processedStaff = Array.isArray(staffData) ? staffData.map(s => ({
          id: s.id,
          name: s.name,
          role: s.role || 'Staff',
        })) : []
        console.log('Processed Staff Data:', processedStaff)
        setStaff(processedStaff)
      } else {
        console.warn('Staff API returned unsuccessful response:', staffResponse)
        setStaff([])
      }
      
      // Process services data
      if (servicesResponse && servicesResponse.success) {
        const servicesData = servicesResponse.data || []
        const processedServices = Array.isArray(servicesData) ? servicesData.map(s => ({
          id: s.id,
          name: s.name,
          price: parseFloat(s.price || 0),
          category: s.category || 'Other',
        })) : []
        console.log('Processed Services Data:', processedServices)
        setServices(processedServices)
      } else {
        console.warn('Services API returned unsuccessful response:', servicesResponse)
        setServices([])
      }
    } catch (err) {
      console.error('Error loading POS data:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load staff and services: ' + (err.message || 'Unknown error'))
      setStaff([])
      setServices([])
    } finally {
      setLoading(false)
    }
  }

  // Filter services by category
  const filteredServices = selectedCategory === 'All' 
    ? services 
    : services.filter(s => s.category === selectedCategory)

  // Get unique categories from services
  const categories = ['All', ...new Set(services.map(s => s.category).filter(Boolean))]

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
              {categories.map(category => (
                <button
                  key={category}
                  className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => {
                    playSoundIfEnabled('click')
                    setSelectedCategory(category)
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <LoadingSpinner size="large" text="Loading services..." />
              </div>
            ) : filteredServices.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--color-text-secondary)' }}>
                {selectedCategory === 'All' 
                  ? 'No services available. Add services in Services Management.'
                  : `No services in "${selectedCategory}" category.`}
              </div>
            ) : (
              <div className="service-grid">
                {filteredServices.map(service => (
                  <div
                    key={service.id}
                    className="service-card"
                    onClick={() => addService(service)}
                  >
                    <div className="service-name">{service.name}</div>
                    <div className="service-price">Rs. {service.price.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pos-section">
            <h3 className="pos-section-title">Select Staff</h3>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <LoadingSpinner size="large" text="Loading staff..." />
              </div>
            ) : staff.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--color-text-secondary)' }}>
                No staff members available. Add staff in Staff Management.
              </div>
            ) : (
              <div className="staff-list">
                {staff.map(s => (
                  <div
                    key={s.id}
                    className={`staff-card ${selectedStaff === s.id ? 'selected' : ''}`}
                    onClick={() => {
                      playSoundIfEnabled('click')
                      setSelectedStaff(s.id)
                    }}
                  >
                    <div className="staff-avatar">{s.name.charAt(0)}</div>
                    <div className="staff-info">
                      <div className="staff-name">{s.name}</div>
                      <div className="staff-role">{s.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
              
              try {
                const { transactionsAPI, customersAPI } = await import('../services/api')
                
                // Find or create customer
                let customerId = null
                try {
                  // Try to find existing customer by phone
                  const customersResponse = await customersAPI.getAll(customer.phone)
                  if (customersResponse.success && customersResponse.data && customersResponse.data.length > 0) {
                    customerId = customersResponse.data[0].id
                  } else {
                    // Create new customer
                    const newCustomerResponse = await customersAPI.add({
                      name: customer.name,
                      phone: customer.phone,
                      email: ''
                    })
                    if (newCustomerResponse.success) {
                      customerId = newCustomerResponse.id
                    }
                  }
                } catch (customerErr) {
                  console.error('Error handling customer:', customerErr)
                  // Continue without customer ID if customer creation fails
                }
                
                // Get selected staff name
                const selectedStaffMember = staff.find(s => s.id === selectedStaff)
                const staffName = selectedStaffMember ? selectedStaffMember.name : ''
                
                // Create transaction for each service
                const transactionPromises = selectedServices.map(service => 
                  transactionsAPI.add({
                    type: 'income',
                    customer_id: customerId,
                    customer_name: customer.name,
                    customer_phone: customer.phone,
                    staff_id: selectedStaff,
                    staff_name: staffName,
                    service_id: service.id,
                    service_name: service.name,
                    amount: service.price,
                    description: `POS Payment: ${service.name}`,
                    payment_method: 'cash',
                    status: 'completed'
                  })
                )
                
                // If discount applied, create a discount transaction entry
                if (discountAmount > 0) {
                  transactionPromises.push(
                    transactionsAPI.add({
                      type: 'expense',
                      description: `Discount applied: ${discount}%`,
                      amount: discountAmount,
                      status: 'completed'
                    })
                  )
                }
                
                // Execute all transaction creations
                const results = await Promise.all(transactionPromises)
                
                // Check if all transactions were successful
                const allSuccess = results.every(r => r.success)
                
                if (allSuccess) {
                  success(`Payment completed! Total: Rs. ${total.toLocaleString()}`)
                  // Reset form
                  setSelectedServices([])
                  setSelectedStaff('')
                  setCustomer({ name: '', phone: '' })
                  setDiscount(0)
                } else {
                  error('Payment processed but some transactions may have failed. Please check Transactions page.')
                }
              } catch (err) {
                console.error('Error processing payment:', err)
                error('Failed to process payment: ' + (err.message || 'Unknown error'))
              } finally {
                setIsProcessing(false)
              }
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

