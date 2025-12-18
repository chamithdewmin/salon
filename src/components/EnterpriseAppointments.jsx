import React, { useState, useEffect } from 'react'
import { EditIcon, TrashIcon, PlusIcon, XIcon, SearchIcon } from './icons/Icons'
import { 
  sendSms, 
  generateConfirmationMessage, 
  generateCancellationMessage,
  generateUpdateMessage
} from '../services/smsService'
import { scheduleReminder, removeReminder, initializeReminderChecker } from '../services/appointmentReminderService'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import '../styles/AppointmentsEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseAppointments() {
  const { success, error, warning, info } = useNotification()
  const [appointments, setAppointments] = useState([])
  const [allAppointments, setAllAppointments] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [filter, setFilter] = useState('all') // 'all', 'today', 'upcoming', 'completed'
  const [showForm, setShowForm] = useState(false)
  const [searchTriggered, setSearchTriggered] = useState(false)
  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    service: '',
    staff: '',
    status: 'pending',
  })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    loadAppointments()
    // Initialize reminder checker on component mount
    initializeReminderChecker()
  }, [])

  const loadAppointments = () => {
    // Mock data
    const mockAppointments = [
      {
        id: 1,
        clientName: 'John Doe',
        phone: '0771234567',
        date: '2024-07-15',
        time: '10:00',
        service: 'Haircut',
        staff: 'John Smith',
        status: 'confirmed',
      },
      {
        id: 2,
        clientName: 'Jane Smith',
        phone: '0772345678',
        date: '2024-07-15',
        time: '11:30',
        service: 'Beard Trim',
        staff: 'Jane Doe',
        status: 'pending',
      },
      {
        id: 3,
        clientName: 'Bob Johnson',
        phone: '0773456789',
        date: '2024-07-15',
        time: '14:00',
        service: 'Styling',
        staff: 'John Smith',
        status: 'confirmed',
      },
      {
        id: 4,
        clientName: 'Alice Brown',
        phone: '0774567890',
        date: '2024-12-18',
        time: '09:00',
        service: 'Haircut',
        staff: 'John Smith',
        status: 'pending',
      },
      {
        id: 5,
        clientName: 'Charlie Wilson',
        phone: '0775678901',
        date: '2024-12-19',
        time: '15:30',
        service: 'Beard Trim',
        staff: 'Jane Doe',
        status: 'confirmed',
      },
    ]
    setAllAppointments(mockAppointments)
    setAppointments(mockAppointments)
  }

  const handleSearch = () => {
    setSearchTriggered(true)
    playSoundIfEnabled('click')
    
    let filtered = [...allAppointments]
    
    // Filter by appointment type
    if (filter !== 'all') {
      const today = new Date().toISOString().split('T')[0]
      filtered = filtered.filter(apt => {
        switch (filter) {
          case 'today':
            return apt.date === today
          case 'upcoming':
            return apt.date >= today && (apt.status === 'pending' || apt.status === 'confirmed')
          case 'completed':
            return apt.status === 'completed'
          default:
            return true
        }
      })
    }
    
    // Filter by selected date
    if (selectedDate) {
      filtered = filtered.filter(apt => apt.date === selectedDate)
    }
    
    setAppointments(filtered)
    
    if (filtered.length === 0) {
      info('No appointments found matching your search criteria')
    } else {
      success(`Found ${filtered.length} appointment(s)`)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      confirmed: 'badge-success',
      pending: 'badge-warning',
      updated: 'badge-neutral',
      completed: 'badge-neutral',
      cancelled: 'badge-error',
    }
    return badges[status] || 'badge-neutral'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const isEditing = !!editingId
    const oldAppointment = isEditing ? appointments.find(a => a.id === editingId) : null
    const statusChanged = isEditing && oldAppointment && oldAppointment.status !== formData.status
    
    let appointmentId
    if (isEditing) {
      appointmentId = editingId
      const updatedAppointments = appointments.map(a => a.id === editingId ? { ...a, ...formData } : a)
      const updatedAllAppointments = allAppointments.map(a => a.id === editingId ? { ...a, ...formData } : a)
      setAppointments(updatedAppointments)
      setAllAppointments(updatedAllAppointments)
    } else {
      appointmentId = Date.now()
      const newAppointment = { id: appointmentId, ...formData }
      setAppointments([...appointments, newAppointment])
      setAllAppointments([...allAppointments, newAppointment])
    }
    
    // Schedule reminder for confirmed appointments (2 hours before)
    if (formData.status === 'confirmed' && formData.phone && formData.date && formData.time) {
      const appointmentDateTime = new Date(`${formData.date}T${formData.time}`)
      const reminderDateTime = new Date(appointmentDateTime.getTime() - 2 * 60 * 60 * 1000) // 2 hours before
      
      // Only schedule if reminder time is in the future and appointment is today or future
      if (reminderDateTime > new Date() && appointmentDateTime >= new Date()) {
        scheduleReminder({
          id: appointmentId,
          clientName: formData.clientName,
          phone: formData.phone,
          date: formData.date,
          time: formData.time,
          service: formData.service,
        })
      }
    } else if (isEditing && oldAppointment) {
      // If status changed from confirmed to something else, remove reminder
      if (oldAppointment.status === 'confirmed' && formData.status !== 'confirmed') {
        removeReminder(appointmentId)
      }
      // If date or time changed, reschedule reminder if status is still confirmed
      else if (formData.status === 'confirmed' && 
               (oldAppointment.date !== formData.date || oldAppointment.time !== formData.time)) {
        // Remove old reminder and schedule new one
        removeReminder(appointmentId)
        const appointmentDateTime = new Date(`${formData.date}T${formData.time}`)
        const reminderDateTime = new Date(appointmentDateTime.getTime() - 2 * 60 * 60 * 1000)
        if (reminderDateTime > new Date() && appointmentDateTime >= new Date()) {
          scheduleReminder({
            id: appointmentId,
            clientName: formData.clientName,
            phone: formData.phone,
            date: formData.date,
            time: formData.time,
            service: formData.service,
          })
        }
      }
    }
    
    // Send SMS based on status
    // Send SMS for: confirmed, cancelled, or updated
    // Don't send SMS for: pending or completed
    // For "updated" status: always send SMS when selected
    // For "confirmed" or "cancelled": send SMS if new appointment or status changed to that
    const isUpdateStatus = formData.status === 'updated'
    const isConfirmOrCancel = formData.status === 'confirmed' || formData.status === 'cancelled'
    const shouldSendSMS = (isUpdateStatus || (isConfirmOrCancel && (!isEditing || statusChanged)))
    
    if (shouldSendSMS && formData.phone) {
      try {
        let message = ''
        if (formData.status === 'confirmed') {
          message = generateConfirmationMessage(
            formData.clientName,
            formData.date,
            formData.time,
            formData.service
          )
        } else if (formData.status === 'cancelled') {
          message = generateCancellationMessage(
            formData.clientName,
            formData.date,
            formData.time
          )
        } else if (formData.status === 'updated') {
          message = generateUpdateMessage(
            formData.clientName,
            formData.date,
            formData.time,
            formData.service
          )
        }
        
        if (message) {
          const smsSuccess = await sendSms(formData.phone, message)
          if (smsSuccess) {
            playSoundIfEnabled('create')
            success(`Appointment ${isEditing ? 'updated' : 'created'} and SMS sent successfully!`)
          } else {
            playSoundIfEnabled('create')
            warning(`Appointment ${isEditing ? 'updated' : 'created'} but SMS failed to send.`)
          }
        }
      } catch (err) {
        console.error('Error sending SMS:', err)
        playSoundIfEnabled('create')
        warning(`Appointment ${isEditing ? 'updated' : 'created'} but SMS failed to send.`)
      }
    } else {
      playSoundIfEnabled('create')
      success(`Appointment ${isEditing ? 'updated' : 'created'} successfully!`)
    }
    
    setFormData({
      clientName: '',
      phone: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      service: '',
      staff: '',
      status: 'pending',
    })
    setShowForm(false)
    setEditingId(null)
  }

  const handleEdit = (appointment) => {
    setFormData(appointment)
    setEditingId(appointment.id)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    const appointment = appointments.find(a => a.id === id)
    if (window.confirm(`Are you sure you want to delete the appointment for ${appointment?.clientName}?`)) {
      playSoundIfEnabled('delete')
      setAppointments(appointments.filter(a => a.id !== id))
      setAllAppointments(allAppointments.filter(a => a.id !== id))
      // Remove scheduled reminder if exists
      removeReminder(id)
      success(`Appointment for ${appointment?.clientName} deleted successfully`)
    }
  }

  // Mock data for dropdowns
  const services = ['Haircut', 'Beard Trim', 'Styling', 'Hair Wash', 'Facial']
  const staffMembers = ['John Smith', 'Jane Doe', 'Bob Johnson']

  return (
    <div className="appointments-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Appointments</h1>
        <p className="page-subtitle">View and manage all customer appointments and bookings.</p>
      </div>
      <div className="page-actions">
        <div className="filter-group">
          <select
            className="input input-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Appointments</option>
            <option value="today">Today</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
          <input
            type="date"
            className="input input-sm"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button 
            className="btn btn-primary btn-search-appointments"
            onClick={handleSearch}
            title="Search appointments"
          >
            <SearchIcon size={16} />
            <span>Search</span>
          </button>
        </div>
          <button 
            className="btn btn-primary"
            onClick={() => {
              playSoundIfEnabled('click')
              setShowForm(true)
              setFormData({
                clientName: '',
                phone: '',
                date: new Date().toISOString().split('T')[0],
                time: '10:00',
                service: '',
                staff: '',
                status: 'pending',
              })
              setEditingId(null)
              info('Creating new appointment')
            }}
          >
            <PlusIcon size={16} style={{ marginRight: '4px' }} />
            New Appointment
          </button>
      </div>

      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">{editingId ? 'Edit Appointment' : 'New Appointment'}</h3>
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                setShowForm(false)
                setFormData({
                  clientName: '',
                  phone: '',
                  date: new Date().toISOString().split('T')[0],
                  time: '10:00',
                  service: '',
                  staff: '',
                  status: 'pending',
                })
                setEditingId(null)
              }}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Client Name</label>
                <input
                  type="text"
                  className="input"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  required
                  placeholder="Enter client name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="text"
                  className="input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  placeholder="Enter phone number"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  className="input"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Service</label>
                <select
                  className="input"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  required
                >
                  <option value="">Select service</option>
                  {services.map(service => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Staff</label>
                <select
                  className="input"
                  value={formData.staff}
                  onChange={(e) => setFormData({ ...formData, staff: e.target.value })}
                  required
                >
                  <option value="">Select staff</option>
                  {staffMembers.map(staff => (
                    <option key={staff} value={staff}>{staff}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="updated">Updated</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Create'} Appointment
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="appointments-content">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Appointments</h3>
            <span className="card-subtitle">{appointments.length} total</span>
          </div>
          <div className="card-body">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Staff</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(appointment => (
                  <tr key={appointment.id}>
                    <td>
                      <div className="time-cell">
                        <div className="time-value">{appointment.time}</div>
                        <div className="time-date">{appointment.date}</div>
                      </div>
                    </td>
                    <td>
                      <div className="client-cell">
                        <div className="client-avatar-small">
                          {appointment.clientName.charAt(0)}
                        </div>
                        <div className="client-name">{appointment.clientName}</div>
                      </div>
                    </td>
                    <td>
                      <div className="table-cell-primary">{appointment.service}</div>
                    </td>
                    <td>
                      <div className="table-cell-secondary">{appointment.staff}</div>
                    </td>
                    <td>
                      <div className="table-cell-secondary">{appointment.phone}</div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-ghost btn-sm" 
                          title="Edit"
                          onClick={() => handleEdit(appointment)}
                        >
                          <EditIcon size={16} />
                        </button>
                        <button 
                          className="btn-ghost btn-sm" 
                          title="Delete"
                          onClick={() => handleDelete(appointment.id)}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnterpriseAppointments

