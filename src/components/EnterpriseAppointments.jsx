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
import ConfirmationModal from './ConfirmationModal'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'
import Pagination from './Pagination'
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
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, appointmentId: null, appointment: null })
  const [formErrors, setFormErrors] = useState({})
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
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadAppointments()
    // Initialize reminder checker on component mount
    initializeReminderChecker()
  }, [])

  // Reset to page 1 when appointments list changes
  useEffect(() => {
    setCurrentPage(1)
  }, [appointments.length])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const { appointmentsAPI } = await import('../services/api')
      const response = await appointmentsAPI.getAll(selectedDate, filter)
      
      console.log('Appointments API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Appointments Data:', data)
        const appointmentsData = Array.isArray(data) ? data.map(apt => ({
          id: apt.id,
          clientName: apt.customer_name || apt.customer_full_name || apt.clientName,
          phone: apt.phone || apt.customer_phone_number || apt.customer_phone,
          date: apt.date,
          time: apt.time,
          service: apt.service_name || apt.service_full_name || apt.service,
          staff: apt.staff_name || apt.staff_full_name || apt.staff,
          status: apt.status,
          notes: apt.notes || '',
        })) : []
        console.log('Processed Appointments Data:', appointmentsData)
        setAllAppointments(appointmentsData)
        setAppointments(appointmentsData)
      } else {
        console.warn('Appointments API returned unsuccessful response:', response)
        setAllAppointments([])
        setAppointments([])
      }
    } catch (err) {
      console.error('Error loading appointments:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load appointments: ' + (err.message || 'Unknown error'))
      setAllAppointments([])
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }

  // Debounce search for better performance
  const [searchDebounceTimer, setSearchDebounceTimer] = useState(null)

  const handleSearch = async () => {
    try {
      setSearchTriggered(true)
      playSoundIfEnabled('click')
      setLoading(true)
      
      const { appointmentsAPI } = await import('../services/api')
      const response = await appointmentsAPI.getAll(selectedDate, filter)
      
      if (response.success) {
        const data = response.data || []
        const appointmentsData = Array.isArray(data) ? data.map(apt => ({
          id: apt.id,
          clientName: apt.customer_name || apt.customer_full_name || apt.clientName,
          phone: apt.phone || apt.customer_phone_number || apt.customer_phone,
          date: apt.date,
          time: apt.time,
          service: apt.service_name || apt.service_full_name || apt.service,
          staff: apt.staff_name || apt.staff_full_name || apt.staff,
          status: apt.status,
          notes: apt.notes || '',
        })) : []
        setAppointments(appointmentsData)
        
        if (appointmentsData.length === 0) {
          info('No appointments found matching your search criteria')
        } else {
          success(`Found ${appointmentsData.length} appointment(s)`)
        }
      } else {
        setAppointments([])
      }
    } catch (err) {
      console.error('Error searching appointments:', err)
      error('Failed to search appointments')
    } finally {
      setLoading(false)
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

  // Form validation
  const validateForm = () => {
    const errors = {}
    if (!formData.clientName.trim()) {
      errors.clientName = 'Client name is required'
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required'
    } else if (!/^0\d{9}$/.test(formData.phone.replace(/\s+/g, ''))) {
      errors.phone = 'Please enter a valid phone number (e.g., 0771234567)'
    }
    if (!formData.service) {
      errors.service = 'Service is required'
    }
    if (!formData.staff) {
      errors.staff = 'Staff member is required'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      error('Please fill in all required fields correctly')
      return
    }
    
    try {
      const { appointmentsAPI } = await import('../services/api')
      const isEditing = !!editingId
      let response
      let appointmentId
      
      if (isEditing) {
        response = await appointmentsAPI.update(editingId, formData)
        if (response.success) {
          appointmentId = editingId
        } else {
          error('Failed to update appointment')
          return
        }
      } else {
        response = await appointmentsAPI.add(formData)
        if (response.success) {
          appointmentId = response.id
        } else {
          error('Failed to create appointment')
          return
        }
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
              success(`Appointment ${isEditing ? 'updated' : 'created'} and SMS sent successfully!`)
            } else {
              warning(`Appointment ${isEditing ? 'updated' : 'created'} but SMS failed to send.`)
            }
          }
        } catch (err) {
          console.error('Error sending SMS:', err)
          warning(`Appointment ${isEditing ? 'updated' : 'created'} but SMS failed to send.`)
        }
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
      setFormErrors({})
      
      if (!shouldSendSMS) {
        playSoundIfEnabled('create')
        success(`Appointment ${isEditing ? 'updated' : 'created'} successfully!`)
      }
    } catch (err) {
      console.error('Error saving appointment:', err)
      error(err.message || 'Failed to save appointment. Please check console for details.')
    }
  }

  const handleEdit = (appointment) => {
    setFormData(appointment)
    setEditingId(appointment.id)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    const appointment = appointments.find(a => a.id === id)
    setDeleteModal({
      isOpen: true,
      appointmentId: id,
      appointment: appointment
    })
  }

  const confirmDelete = async () => {
    const { appointmentId, appointment } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { appointmentsAPI } = await import('../services/api')
      const response = await appointmentsAPI.delete(appointmentId)
      
      if (response.success) {
        // Remove scheduled reminder if exists
        removeReminder(appointmentId)
        success(`Appointment for ${appointment?.clientName} deleted successfully`)
        loadAppointments()
      }
    } catch (err) {
      console.error('Error deleting appointment:', err)
      error('Failed to delete appointment')
    } finally {
      setDeleteModal({ isOpen: false, appointmentId: null, appointment: null })
    }
  }

  // Fetch services and staff for dropdowns
  const [services, setServices] = useState([])
  const [staffMembers, setStaffMembers] = useState([])

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        const { servicesAPI, staffAPI } = await import('../services/api')
        const [servicesRes, staffRes] = await Promise.all([
          servicesAPI.getAll(),
          staffAPI.getAll()
        ])
        
        console.log('Appointments Dropdown Services API Response:', servicesRes)
        console.log('Appointments Dropdown Staff API Response:', staffRes)
        
        if (servicesRes && servicesRes.success) {
          const servicesData = servicesRes.data || []
          console.log('Appointments Dropdown Services Data:', servicesData)
          const processedServices = Array.isArray(servicesData) ? servicesData.map(s => s.name) : []
          console.log('Processed Appointments Services:', processedServices)
          setServices(processedServices)
        } else {
          console.warn('Appointments Dropdown Services API returned unsuccessful response:', servicesRes)
          setServices([])
        }
        
        if (staffRes && staffRes.success) {
          const staffData = staffRes.data || []
          console.log('Appointments Dropdown Staff Data:', staffData)
          const processedStaff = Array.isArray(staffData) ? staffData.map(s => s.name) : []
          console.log('Processed Appointments Staff:', processedStaff)
          setStaffMembers(processedStaff)
        } else {
          console.warn('Appointments Dropdown Staff API returned unsuccessful response:', staffRes)
          setStaffMembers([])
        }
      } catch (err) {
        console.error('Error loading dropdown data:', err)
        console.error('Error details:', {
          message: err.message,
          stack: err.stack,
          response: err.response
        })
        setServices([])
        setStaffMembers([])
      }
    }
    loadDropdownData()
  }, [])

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
                <label className="form-label">
                  Service <span className="required-asterisk">*</span>
                </label>
                <select
                  className={`input ${formErrors.service ? 'input-error' : ''}`}
                  value={formData.service}
                  onChange={(e) => {
                    setFormData({ ...formData, service: e.target.value })
                    if (formErrors.service) {
                      setFormErrors({ ...formErrors, service: '' })
                    }
                  }}
                  aria-invalid={!!formErrors.service}
                  aria-describedby={formErrors.service ? 'service-error' : undefined}
                >
                  <option value="">Select service</option>
                  {services.map(service => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </select>
                {formErrors.service && (
                  <span id="service-error" className="form-error">{formErrors.service}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Staff <span className="required-asterisk">*</span>
                </label>
                <select
                  className={`input ${formErrors.staff ? 'input-error' : ''}`}
                  value={formData.staff}
                  onChange={(e) => {
                    setFormData({ ...formData, staff: e.target.value })
                    if (formErrors.staff) {
                      setFormErrors({ ...formErrors, staff: '' })
                    }
                  }}
                  aria-invalid={!!formErrors.staff}
                  aria-describedby={formErrors.staff ? 'staff-error' : undefined}
                >
                  <option value="">Select staff</option>
                  {staffMembers.map(staff => (
                    <option key={staff} value={staff}>{staff}</option>
                  ))}
                </select>
                {formErrors.staff && (
                  <span id="staff-error" className="form-error">{formErrors.staff}</span>
                )}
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
        {loading ? (
          <div className="card">
            <div className="card-body" style={{ padding: 'var(--spacing-3xl)' }}>
              <LoadingSpinner size="large" text="Loading appointments..." />
            </div>
          </div>
        ) : appointments.length === 0 ? (
          <EmptyState
            icon="📅"
            title={searchTriggered ? "No appointments found" : "No appointments yet"}
            message={searchTriggered 
              ? "Try adjusting your filters or date range to see more results."
              : "Get started by creating your first appointment."
            }
            actionLabel="New Appointment"
            onAction={() => {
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
            }}
            type={searchTriggered ? 'search' : 'default'}
          />
        ) : (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Appointments</h3>
              <span className="card-subtitle">{appointments.length} {appointments.length === 1 ? 'appointment' : 'appointments'}</span>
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
                  {appointments
                    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                    .map(appointment => (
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
                          aria-label={`Edit appointment for ${appointment.clientName}`}
                          onClick={() => handleEdit(appointment)}
                        >
                          <EditIcon size={16} />
                        </button>
                        <button 
                          className="btn-ghost btn-sm" 
                          title="Delete"
                          aria-label={`Delete appointment for ${appointment.clientName}`}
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
              {appointments.length > itemsPerPage && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(appointments.length / itemsPerPage)}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={appointments.length}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, appointmentId: null, appointment: null })}
        onConfirm={confirmDelete}
        title="Delete Appointment"
        message={`Are you sure you want to delete the appointment for ${deleteModal.appointment?.clientName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default EnterpriseAppointments

