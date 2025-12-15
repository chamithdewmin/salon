import React, { useState, useEffect } from 'react'
import '../styles/SMSEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseSMS() {
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = () => {
    setCustomers([
      { id: 1, name: 'John Doe', phone: '0771234567' },
      { id: 2, name: 'Jane Smith', phone: '0772345678' },
      { id: 3, name: 'Bob Johnson', phone: '0773456789' },
    ])
  }

  useEffect(() => {
    if (selectedCustomer) {
      const customer = customers.find(c => c.id === Number(selectedCustomer))
      if (customer) {
        setPhone(customer.phone)
      }
    }
  }, [selectedCustomer, customers])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!phone || !message) {
      alert('Please enter phone number and message.')
      return
    }

    setSending(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    alert('SMS sent successfully!')
    setPhone('')
    setMessage('')
    setSelectedCustomer('')
    setSending(false)
  }

  const messageTemplates = [
    { label: 'Appointment Reminder', text: 'Dear Customer, your appointment is scheduled for {date} at {time}. Please be on time. - Salon Magical' },
    { label: 'Appointment Confirmation', text: 'Dear Customer, your appointment has been confirmed for {date} at {time}. - Salon Magical' },
    { label: 'Thank You', text: 'Thank you for visiting Salon Magical. We hope to see you again soon!' },
  ]

  const useTemplate = (template) => {
    setMessage(template.text)
  }

  return (
    <div className="sms-enterprise">
      <div className="page-header-actions">
        <div>
          <h2 className="page-title">SMS Sender</h2>
          <p className="page-subtitle">Send SMS notifications to customers</p>
        </div>
      </div>

      <div className="sms-layout">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Compose Message</h3>
          </div>
          <form onSubmit={handleSend} className="card-body">
            <div className="form-group">
              <label className="form-label">Select Customer (Optional)</label>
              <select
                className="input"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
              >
                <option value="">Select customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="input"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="input"
                rows="8"
                placeholder="Enter your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <div className="message-counter">
                {message.length} characters
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send SMS'}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Message Templates</h3>
          </div>
          <div className="card-body">
            <div className="templates-list">
              {messageTemplates.map((template, index) => (
                <div key={index} className="template-item">
                  <div className="template-header">
                    <h4 className="template-label">{template.label}</h4>
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => useTemplate(template)}
                    >
                      Use
                    </button>
                  </div>
                  <p className="template-text">{template.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnterpriseSMS

