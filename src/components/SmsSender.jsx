import React, { useState } from 'react'
import { smsAPI, customersAPI } from '../services/api'
import '../styles/SmsSender.css'

function SmsSender() {
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState('')

  React.useEffect(() => {
    loadCustomers()
  }, [])

  React.useEffect(() => {
    if (selectedCustomer) {
      const customer = customers.find(c => c.name === selectedCustomer)
      if (customer) {
        setPhone(customer.phone)
      }
    }
  }, [selectedCustomer, customers])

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

  const handleSend = async () => {
    if (!phone || !message) {
      alert('Please enter phone number and message.')
      return
    }

    try {
      // await smsAPI.send(phone, message)
      alert('SMS sent successfully!')
      setPhone('')
      setMessage('')
      setSelectedCustomer('')
    } catch (error) {
      alert('Error sending SMS: ' + error.message)
    }
  }

  return (
    <div className="sms-sender-container">
      <h2 className="page-title">SMS Sender</h2>

      <div className="sms-content">
        <div className="sms-form">
          <h3>Send SMS</h3>
          <div className="form-group">
            <label>Select Customer (Optional)</label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              <option value="">Select Customer</option>
              {customers.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-group">
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter message"
              rows="6"
            />
          </div>

          <button className="btn-primary" onClick={handleSend}>
            Send SMS
          </button>
        </div>
      </div>
    </div>
  )
}

export default SmsSender

