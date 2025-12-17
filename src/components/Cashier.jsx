import React, { useState, useEffect } from 'react'
import { servicesAPI, staffAPI, customersAPI, salesAPI } from '../services/api'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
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
      // In production, use actual API calls
      // const [servicesData, staffData, customersData] = await Promise.all([
      //   servicesAPI.getAll(),
      //   staffAPI.getAll(),
      //   customersAPI.getAll(),
      // ])
      // setServices(servicesData)
      // setStaff(staffData)
      // setCustomers(customersData)
      
      // Mock data for now
      setServices([
        { id: 1, name: 'Haircut', price: 500 },
        { id: 2, name: 'Beard Trim', price: 300 },
      ])
      setStaff([
        { id: 1, name: 'Owner' },
        { id: 2, name: 'John Doe' },
      ])
      setCustomers([])
    } catch (error) {
      alert('Error loading data: ' + error.message)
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

    try {
      const date = new Date().toISOString().split('T')[0]
      const servicesList = paymentSummary.map(p => p.service).join(', ')
      const staffName = paymentSummary[0].staff
      const description = paymentSummary.map(p => p.description).join('; ')
      const total = parseFloat(totalAmount)

      // In production, use actual API call
      // await salesAPI.add({
      //   customerName,
      //   phoneNumber,
      //   services: servicesList,
      //   staff: staffName,
      //   amount: total,
      //   description,
      //   date,
      // })

      playSoundIfEnabled('create')
      success(`Payment of Rs. ${total.toLocaleString()} recorded successfully`)
      clearFields()
    } catch (err) {
      error(`Error saving payment: ${err.message}`)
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
          </div>

          <div className="form-group">
            <label>Staff</label>
            <select
              value={selectedStaff}
              onChange={(e) => setSelectedStaff(e.target.value)}
            >
              <option value="">Select Staff</option>
              {staff.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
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

