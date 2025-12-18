import React, { useState, useEffect } from 'react'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import LoadingSpinner from './LoadingSpinner'
import '../styles/Cashier.css'

function Cashier() {
  const { success, error, info } = useNotification()
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [selectedStaff, setSelectedStaff] = useState('')
  const [useCustomAmount, setUseCustomAmount] = useState(false)
  const [customDescription, setCustomDescription] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [totalAmount, setTotalAmount] = useState('0.00')
  const [cashGiven, setCashGiven] = useState('')
  const [change, setChange] = useState('')
  
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [customers, setCustomers] = useState([])
  const [paymentSummary, setPaymentSummary] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (phoneNumber.length >= 7) {
      const customer = customers.find(c => c.phone === phoneNumber)
      if (customer) {
        setCustomerName(customer.name)
      }
    }
  }, [phoneNumber, customers])

  useEffect(() => {
    if (customerName.length >= 2) {
      const filtered = customers.filter(c =>
        c.name.toLowerCase().includes(customerName.toLowerCase())
      )
      setFilteredCustomers(filtered)
    } else {
      setFilteredCustomers(customers)
    }
  }, [customerName, customers])

  useEffect(() => {
    const total = paymentSummary.reduce((sum, item) => sum + item.amount, 0)
    setTotalAmount(total.toFixed(2))
  }, [paymentSummary])

  useEffect(() => {
    if (cashGiven && totalAmount) {
      const cash = parseFloat(cashGiven) || 0
      const total = parseFloat(totalAmount) || 0
      setChange(cash >= total ? (cash - total).toFixed(2) : '')
    } else {
      setChange('')
    }
  }, [cashGiven, totalAmount])

  const loadData = async () => {
    try {
      setLoading(true)
      // Load staff, services, and customers from database
      const { servicesAPI, staffAPI, customersAPI } = await import('../services/api')
      const [servicesResponse, staffResponse, customersResponse] = await Promise.all([
        servicesAPI.getAll(),
        staffAPI.getAll(),
        customersAPI.getAll()
      ])
      
      console.log('Cashier Services API Response:', servicesResponse)
      console.log('Cashier Staff API Response:', staffResponse)
      console.log('Cashier Customers API Response:', customersResponse)
      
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
      
      // Process customers data
      if (customersResponse && customersResponse.success) {
        const customersData = customersResponse.data || []
        const processedCustomers = Array.isArray(customersData) ? customersData.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          email: c.email || '',
        })) : []
        console.log('Processed Customers Data:', processedCustomers)
        setCustomers(processedCustomers)
      } else {
        console.warn('Customers API returned unsuccessful response:', customersResponse)
        setCustomers([])
      }
    } catch (err) {
      console.error('Error loading cashier data:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load data: ' + (err.message || 'Unknown error'))
      setServices([])
      setStaff([])
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddService = () => {
    if (!customerName || !selectedService || !selectedStaff) {
      error('Please fill all fields')
      return
    }

    const existing = paymentSummary.find(
      p => p.customerName === customerName && p.service === selectedService
    )
    if (existing) {
      error('This service is already added for this customer')
      return
    }

    let amount, description
    if (useCustomAmount) {
      if (!customAmount) {
        error('Please enter the custom amount')
        return
      }
      amount = parseFloat(customAmount)
      description = customDescription || selectedService
    } else {
      const service = services.find(s => s.name === selectedService)
      amount = service ? service.price : 0
      description = selectedService
    }

    playSoundIfEnabled('click')
    setPaymentSummary([
      ...paymentSummary,
      {
        id: Date.now(),
        customerName,
        service: selectedService,
        staff: selectedStaff,
        amount,
        description,
      },
    ])

    setSelectedService('')
    setSelectedStaff('')
    setCustomDescription('')
    setCustomAmount('')
    success(`${selectedService} added to payment`)
  }

  const handleRemoveService = (id) => {
    playSoundIfEnabled('click')
    const item = paymentSummary.find(p => p.id === id)
    setPaymentSummary(paymentSummary.filter(p => p.id !== id))
    info(`${item?.service} removed from payment`)
  }

  const handleAddPayment = async () => {
    if (paymentSummary.length === 0) {
      error('Please add at least one service')
      return
    }

    if (!phoneNumber || !customerName) {
      error('Please enter customer name and phone number')
      return
    }

    // Phone validation
    if (!/^0\d{9}$/.test(phoneNumber.replace(/\s+/g, ''))) {
      error('Please enter a valid phone number (e.g., 0771234567)')
      return
    }

    try {
      const { transactionsAPI, customersAPI } = await import('../services/api')
      
      // Find or create customer
      let customerId = null
      try {
        // Try to find existing customer by phone
        const customersResponse = await customersAPI.getAll(phoneNumber)
        if (customersResponse.success && customersResponse.data && customersResponse.data.length > 0) {
          customerId = customersResponse.data[0].id
          // Update customer name if different
          if (customersResponse.data[0].name !== customerName) {
            await customersAPI.update(customerId, { name: customerName })
          }
        } else {
          // Create new customer
          const newCustomerResponse = await customersAPI.add({
            name: customerName,
            phone: phoneNumber,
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
      
      const total = parseFloat(totalAmount)
      const date = new Date().toISOString().split('T')[0]
      
      // Get staff ID from staff name
      const selectedStaffMember = staff.find(s => s.name === paymentSummary[0].staff)
      const staffId = selectedStaffMember ? selectedStaffMember.id : null
      const staffName = paymentSummary[0].staff
      
      // Create transaction for each service in payment summary
      const transactionPromises = paymentSummary.map(item => {
        // Find service ID from service name
        const serviceItem = services.find(s => s.name === item.service)
        const serviceId = serviceItem ? serviceItem.id : null
        
        return transactionsAPI.add({
          type: 'income',
          customer_id: customerId,
          customer_name: customerName,
          customer_phone: phoneNumber,
          staff_id: staffId,
          staff_name: staffName,
          service_id: serviceId,
          service_name: item.service,
          amount: item.amount,
          description: item.description || item.service,
          payment_method: 'cash',
          status: 'completed',
          date: date
        })
      })
      
      // Execute all transaction creations
      const results = await Promise.all(transactionPromises)
      
      // Check if all transactions were successful
      const allSuccess = results.every(r => r.success)
      
      if (allSuccess) {
        playSoundIfEnabled('create')
        success(`Payment of Rs. ${total.toLocaleString()} recorded successfully`)
        clearFields()
      } else {
        error('Payment processed but some transactions may have failed. Please check Transactions page.')
      }
    } catch (err) {
      console.error('Error saving payment:', err)
      error(`Error saving payment: ${err.message || 'Unknown error'}`)
    }
  }

  const clearFields = () => {
    setCustomerName('')
    setPhoneNumber('')
    setSelectedService('')
    setSelectedStaff('')
    setUseCustomAmount(false)
    setCustomDescription('')
    setCustomAmount('')
    setPaymentSummary([])
    setTotalAmount('0.00')
    setCashGiven('')
    setChange('')
  }

  const handleRefresh = () => {
    playSoundIfEnabled('click')
    clearFields()
    loadData()
    info('Form refreshed')
  }

  return (
    <div className="cashier-container">
      <h2 className="page-title">Cashier</h2>

      <div className="cashier-content">
        <div className="cashier-form">
          <div className="form-group">
            <label>Customer Name</label>
            <input
              type="text"
              list="customers-list"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
            />
            <datalist id="customers-list">
              {filteredCustomers.map(c => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-group">
            <label>Service</label>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-md)' }}>
                <LoadingSpinner size="small" text="Loading services..." />
              </div>
            ) : (
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
              >
                <option value="">Select Service</option>
                {services.map(s => (
                  <option key={s.id} value={s.name}>
                    {s.name} - Rs. {s.price.toFixed(2)}
                  </option>
                ))}
              </select>
            )}
            {!loading && services.length === 0 && (
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
                No services available. Add services in Services Management.
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Staff</label>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-md)' }}>
                <LoadingSpinner size="small" text="Loading staff..." />
              </div>
            ) : (
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
              >
                <option value="">Select Staff</option>
                {staff.map(s => (
                  <option key={s.id} value={s.name}>
                    {s.name} {s.role ? `- ${s.role}` : ''}
                  </option>
                ))}
              </select>
            )}
            {!loading && staff.length === 0 && (
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
                No staff members available. Add staff in Staff Management.
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={useCustomAmount}
                onChange={(e) => setUseCustomAmount(e.target.checked)}
              />
              Use Custom Amount
            </label>
          </div>

          {useCustomAmount && (
            <>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder="Enter description"
                />
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
            </>
          )}

          <button className="btn-add" onClick={handleAddService}>
            Add Service
          </button>
        </div>

        <div className="payment-summary">
          <h3>Payment Summary</h3>
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Staff</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {paymentSummary.map(item => (
                <tr key={item.id}>
                  <td>{item.customerName}</td>
                  <td>{item.service}</td>
                  <td>{item.staff}</td>
                  <td>Rs. {item.amount.toFixed(2)}</td>
                  <td>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveService(item.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="total-section">
            <div className="total-row">
              <span>Total Amount:</span>
              <span className="total-amount">Rs. {totalAmount}</span>
            </div>
            <div className="total-row">
              <label>Cash Given:</label>
              <input
                type="number"
                value={cashGiven}
                onChange={(e) => setCashGiven(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="total-row">
              <span>Change:</span>
              <span className="change-amount">Rs. {change}</span>
            </div>
          </div>

          <div className="action-buttons">
            <button className="btn-primary" onClick={handleAddPayment}>
              Add Payment
            </button>
            <button className="btn-secondary" onClick={handleRefresh}>
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cashier

