import React, { useState, useEffect } from 'react'
import { sendSms } from '../services/smsService'
import { useNotification } from '../context/NotificationContext'
import { EditIcon, XIcon, SearchIcon, PlusIcon } from './icons/Icons'
import '../styles/SMSEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseSMS() {
  const { success, error, info, warning } = useNotification()
  const [customers, setCustomers] = useState([])
  const [selectedCustomerIds, setSelectedCustomerIds] = useState([])
  const [selectAll, setSelectAll] = useState(false)
  const [manualNumbers, setManualNumbers] = useState([''])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingTemplateIndex, setEditingTemplateIndex] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      const { customersAPI } = await import('../services/api')
      const response = await customersAPI.getAll()
      
      console.log('SMS Customers API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('SMS Customers Data:', data)
        const customersData = Array.isArray(data) ? data.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
        })) : []
        console.log('Processed SMS Customers Data:', customersData)
        setCustomers(customersData)
      } else {
        console.warn('SMS Customers API returned unsuccessful response:', response)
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
    }
  }

  const filteredCustomers = searchTerm.trim() 
    ? customers.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
      )
    : customers

  const handleSelectAll = (checked) => {
    setSelectAll(checked)
    if (checked) {
      setSelectedCustomerIds(filteredCustomers.map(c => c.id))
    } else {
      setSelectedCustomerIds([])
    }
  }

  const handleCustomerToggle = (customerId) => {
    setSelectedCustomerIds(prev => {
      if (prev.includes(customerId)) {
        const updated = prev.filter(id => id !== customerId)
        setSelectAll(false)
        return updated
      } else {
        const updated = [...prev, customerId]
        // Check if all filtered customers are selected
        if (updated.length === filteredCustomers.length && filteredCustomers.length > 0) {
          setSelectAll(true)
        }
        return updated
      }
    })
  }

  const handleAddManualNumber = () => {
    setManualNumbers([...manualNumbers, ''])
  }

  const handleAddManualNumberAndFocus = () => {
    setManualNumbers([...manualNumbers, ''])
    // Focus will be handled by the input's autoFocus
  }

  const handleManualNumberChange = (index, value) => {
    const updated = [...manualNumbers]
    updated[index] = value
    setManualNumbers(updated)
  }

  const handleRemoveManualNumber = (index) => {
    if (manualNumbers.length > 1) {
      setManualNumbers(manualNumbers.filter((_, i) => i !== index))
    } else {
      setManualNumbers([''])
    }
  }

  const getSelectedRecipients = () => {
    const selectedCustomers = customers.filter(c => selectedCustomerIds.includes(c.id))
    const customerPhones = selectedCustomers.map(c => c.phone)
    const validManualNumbers = manualNumbers.filter(num => num.trim() !== '')
    return [...customerPhones, ...validManualNumbers]
  }

  const handleSend = async (e) => {
    e.preventDefault()
    
    const recipients = getSelectedRecipients()
    
    if (recipients.length === 0) {
      error('Please select at least one customer or enter a phone number.')
      return
    }

    if (!message.trim()) {
      error('Please enter a message.')
      return
    }

    setSending(true)
    playSoundIfEnabled('click')
    
    try {
      let successCount = 0
      let failCount = 0

      for (const phone of recipients) {
        const success = await sendSms(phone, message)
        if (success) {
          successCount++
        } else {
          failCount++
        }
        // Small delay between messages to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500))
      }

      if (failCount === 0) {
        success(`SMS sent successfully to ${successCount} recipient(s)!`)
      } else {
        warning(`SMS sent to ${successCount} recipient(s), ${failCount} failed.`)
      }

      // Reset form
      setSelectedCustomerIds([])
      setSelectAll(false)
      setManualNumbers([''])
      setMessage('')
    } catch (err) {
      console.error('Error sending SMS:', err)
      error('Error sending SMS. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const loadEmergencyTemplates = () => {
    try {
      const saved = localStorage.getItem('emergency_templates')
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (err) {
      console.error('Error loading templates:', err)
      error('Error loading templates')
    }
    // Default templates
    return [
    // Emergency Close Section
    { 
      id: 1,
      category: 'Emergency Close',
      label: 'Salon Closed Today', 
      text: 'Dear Valued Customer, we are closed today due to an emergency. We apologize for any inconvenience. We will resume operations tomorrow. - Salon Magical' 
    },
    { 
      id: 2,
      category: 'Emergency Close',
      label: 'Salon Closed Tomorrow', 
      text: 'Dear Valued Customer, we will be closed tomorrow. We apologize for any inconvenience. - Salon Magical' 
    },
    { 
      id: 3,
      category: 'Emergency Close',
      label: 'Temporary Closure', 
      text: 'Dear Customer, we are temporarily closed. We will update you when we resume operations. Thank you for your understanding. - Salon Magical' 
    },
    // Emergency Reason Section
    { 
      id: 4,
      category: 'Emergency Reason',
      label: 'Staff Emergency', 
      text: 'Dear Customer, we are closed today due to a staff emergency. We apologize for any inconvenience. Please contact us to reschedule your appointment. - Salon Magical' 
    },
    { 
      id: 5,
      category: 'Emergency Reason',
      label: 'Power Outage', 
      text: 'Dear Customer, we are temporarily closed due to a power outage in our area. We will resume operations as soon as power is restored. - Salon Magical' 
    },
    { 
      id: 6,
      category: 'Emergency Reason',
      label: 'Maintenance Work', 
      text: 'Dear Customer, we are closed today for essential maintenance work. We will reopen tomorrow. Thank you for your understanding. - Salon Magical' 
    },
    { 
      id: 7,
      category: 'Emergency Reason',
      label: 'Weather Emergency', 
      text: 'Dear Customer, due to severe weather conditions, we are closed today for safety reasons. We will resume operations when conditions improve. - Salon Magical' 
    },
    // Useful Salon Messages
    { 
      id: 8,
      category: 'Useful Messages',
      label: 'New Service Available', 
      text: 'Dear Customer, we are excited to announce a new service available at Salon Magical! Visit us to experience our latest offering. - Salon Magical' 
    },
    { 
      id: 9,
      category: 'Useful Messages',
      label: 'Special Discount Offer', 
      text: 'Dear Valued Customer, enjoy 20% off on all services this week! Book your appointment now. Limited time offer. - Salon Magical' 
    },
    { 
      id: 10,
      category: 'Useful Messages',
      label: 'Loyalty Points Reminder', 
      text: 'Dear Customer, you have accumulated loyalty points! Redeem them on your next visit for discounts. - Salon Magical' 
    },
    { 
      id: 11,
      category: 'Useful Messages',
      label: 'Holiday Greeting', 
      text: 'Dear Customer, wishing you a wonderful holiday season! Book your appointment for a fresh new look. - Salon Magical' 
    },
    { 
      id: 12,
      category: 'Useful Messages',
      label: 'Birthday Special', 
      text: 'Dear Customer, happy birthday! Enjoy a special discount on your birthday month. Visit us to celebrate! - Salon Magical' 
    },
    { 
      id: 13,
      category: 'Useful Messages',
      label: 'Weekend Special', 
      text: 'Dear Customer, book your weekend appointment and get 15% off! Limited slots available. - Salon Magical' 
    },
    { 
      id: 14,
      category: 'Useful Messages',
      label: 'Referral Bonus', 
      text: 'Dear Customer, refer a friend and both of you get 10% off on your next visit! - Salon Magical' 
    },
    { 
      id: 15,
      category: 'Useful Messages',
      label: 'Thank You Message', 
      text: 'Dear Customer, thank you for choosing Salon Magical! We hope to see you again soon. - Salon Magical' 
    },
  ]
  }

  const [emergencyTemplates, setEmergencyTemplates] = useState(loadEmergencyTemplates())

  const [editingEmergencyText, setEditingEmergencyText] = useState('')

  const handleEditEmergencyTemplate = (template, index) => {
    setEditingTemplateIndex(index)
    setEditingEmergencyText(template.text)
  }

  const handleSaveEmergencyTemplate = (index) => {
    const updated = [...emergencyTemplates]
    updated[index] = { ...updated[index], text: editingEmergencyText }
    setEmergencyTemplates(updated)
    setEditingTemplateIndex(null)
    setEditingEmergencyText('')
    // Save to localStorage for persistence
    localStorage.setItem('emergency_templates', JSON.stringify(updated))
  }

  const handleCancelEdit = () => {
    setEditingTemplateIndex(null)
    setEditingEmergencyText('')
  }

  const useEmergencyTemplate = (template) => {
    setMessage(template.text)
  }


  const selectedRecipients = getSelectedRecipients()

  return (
    <div className="sms-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">SMS Sender</h1>
        <p className="page-subtitle">Send SMS notifications and messages to customers.</p>
      </div>

      <div className="sms-layout-large">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Compose Message</h3>
          </div>
          <form onSubmit={handleSend} className="card-body">
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="input"
                rows="5"
                placeholder="Enter your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <div className="message-counter">
                {message.length} characters
              </div>
            </div>

            {selectedRecipients.length > 0 && (
              <div className="selected-recipients">
                <div className="recipients-header">
                  <strong>Recipients ({selectedRecipients.length}):</strong>
                </div>
                <div className="recipients-list">
                  {selectedRecipients.map((phone, index) => (
                    <span key={index} className="recipient-badge">{phone}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={sending || selectedRecipients.length === 0}>
                {sending ? `Sending to ${selectedRecipients.length}...` : `Send SMS to ${selectedRecipients.length || 0}`}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Select Recipients</h3>
            <span className="card-subtitle">{selectedRecipients.length} selected</span>
          </div>
          <div className="card-body">
            <div className="recipients-search-section">
              <div className="search-input-wrapper">
                <SearchIcon size={18} className="search-icon" />
                <input
                  type="text"
                  className="input search-input"
                  placeholder="Search by name or phone number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    <XIcon size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="customers-selection">
              <div className="select-all-row">
                <label className="checkbox-label select-all-toggle">
                  <input
                    type="checkbox"
                    checked={selectAll && filteredCustomers.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    disabled={filteredCustomers.length === 0}
                  />
                  <span className="select-all-text">
                    Select All ({filteredCustomers.length} {filteredCustomers.length === 1 ? 'contact' : 'contacts'})
                  </span>
                </label>
                {filteredCustomers.length > 0 && (
                  <span className="selected-count">
                    {selectedCustomerIds.filter(id => filteredCustomers.some(c => c.id === id)).length} selected
                  </span>
                )}
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="no-contacts-found">
                  <p>No contacts found matching "{searchTerm}"</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="customers-list">
                  {filteredCustomers.map(customer => (
                    <label key={customer.id} className="customer-checkbox-item">
                      <input
                        type="checkbox"
                        checked={selectedCustomerIds.includes(customer.id)}
                        onChange={() => handleCustomerToggle(customer.id)}
                      />
                      <div className="customer-info">
                        <span className="customer-name">{customer.name}</span>
                        <span className="customer-phone">{customer.phone}</span>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="manual-numbers-section">
              <div className="section-header">
                <h4>Or Add Phone Numbers Manually</h4>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAddManualNumberAndFocus}
                >
                  <PlusIcon size={16} />
                  <span>Add Number</span>
                </button>
              </div>
              <div className="manual-numbers-list">
                {manualNumbers.map((number, index) => (
                  <div key={index} className="manual-number-row">
                    <input
                      type="tel"
                      className="input"
                      placeholder="Enter phone number (e.g., 0771234567)"
                      value={number}
                      onChange={(e) => handleManualNumberChange(index, e.target.value)}
                      autoFocus={index === manualNumbers.length - 1 && number === ''}
                    />
                    {manualNumbers.length > 1 && (
                      <button
                        type="button"
                        className="btn-ghost btn-sm remove-number-btn"
                        onClick={() => handleRemoveManualNumber(index)}
                        title="Remove this number"
                      >
                        <XIcon size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card emergency-templates-card">
          <div className="card-header">
            <h3 className="card-title">Emergency Messages</h3>
          </div>
          <div className="card-body">
            {['Emergency Close', 'Emergency Reason', 'Useful Messages'].map((category) => {
              const categoryTemplates = emergencyTemplates.filter(t => t.category === category)
              return (
                <div key={category} className="template-category-section">
                  <h4 className="template-category-title">{category}</h4>
                  <div className="emergency-templates-list">
                    {categoryTemplates.map((template, templateIndex) => {
                      const globalIndex = emergencyTemplates.findIndex(t => t.id === template.id)
                      return (
                        <div key={template.id} className="emergency-template-item">
                          <div className="emergency-template-header">
                            <h4 className="emergency-template-label">{template.label}</h4>
                            <div className="emergency-template-actions">
                              {editingTemplateIndex === globalIndex ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn-ghost btn-sm"
                                    onClick={() => handleSaveEmergencyTemplate(globalIndex)}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-ghost btn-sm"
                                    onClick={handleCancelEdit}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    className="btn-ghost btn-sm"
                                    onClick={() => useEmergencyTemplate(template)}
                                    title="Use this template"
                                  >
                                    Use
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-ghost btn-sm"
                                    onClick={() => handleEditEmergencyTemplate(template, globalIndex)}
                                    title="Edit this template"
                                  >
                                    <EditIcon size={16} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          {editingTemplateIndex === globalIndex ? (
                            <textarea
                              className="input emergency-template-edit"
                              rows="4"
                              value={editingEmergencyText}
                              onChange={(e) => setEditingEmergencyText(e.target.value)}
                              placeholder="Edit emergency message..."
                            />
                          ) : (
                            <p className="emergency-template-text">{template.text}</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}

export default EnterpriseSMS

