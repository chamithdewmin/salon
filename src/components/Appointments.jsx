import React, { useState, useEffect } from 'react'
import { appointmentsAPI, servicesAPI, staffAPI, customersAPI } from '../services/api'
import '../styles/Appointments.css'

function Appointments() {
  const [clientName, setClientName] = useState('')
  const [clientContact, setClientContact] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [hour, setHour] = useState('')
  const [minute, setMinute] = useState('')
  const [ampm, setAmpm] = useState('AM')
  const [serviceType, setServiceType] = useState('')
  const [appointmentType, setAppointmentType] = useState('Walk-in')
  const [staffName, setStaffName] = useState('')
  const [searchName, setSearchName] = useState('')
  const [dateFilter, setDateFilter] = useState('All')
  
  const [appointments, setAppointments] = useState([])
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [customers, setCustomers] = useState([])
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [searchName, dateFilter, appointments])

  useEffect(() => {
    if (clientName) {
      const customer = customers.find(c => c.name === clientName)
      if (customer) {
        setClientContact(customer.phone)
      }
    }
  }, [clientName, customers])

  const loadData = async () => {
    try {
      // Mock data - replace with actual API calls
      setServices([
        { id: 1, name: 'Haircut' },
        { id: 2, name: 'Beard Trim' },
      ])
      setStaff([
        { id: 1, name: 'Owner' },
        { id: 2, name: 'John Doe' },
      ])
      setCustomers([])
      setAppointments([])
    } catch (error) {
      alert('Error loading data: ' + error.message)
    }
  }

  const filterAppointments = () => {
    let filtered = [...appointments]

    if (searchName) {
      filtered = filtered.filter(a =>
        a.clientName.toLowerCase().includes(searchName.toLowerCase())
      )
    }

    if (dateFilter && dateFilter !== 'All') {
      const today = new Date().toISOString().split('T')[0]
      if (dateFilter === 'Today') {
        filtered = filtered.filter(a => a.date === today)
      } else if (dateFilter === 'This Week') {
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekEnd.getDate() + 6)
        filtered = filtered.filter(a => {
          const apptDate = new Date(a.date)
          return apptDate >= weekStart && apptDate <= weekEnd
        })
      } else {
        filtered = filtered.filter(a => a.date === dateFilter)
      }
    }

    setFilteredAppointments(filtered)
  }

  const handleAddAppointment = async () => {
    if (!clientName || !clientContact || !appointmentDate || !hour || !minute || !serviceType || !staffName) {
      alert('Please fill all fields.')
      return
    }

    try {
      let timeHour = parseInt(hour)
      if (ampm === 'PM' && timeHour < 12) timeHour += 12
      if (ampm === 'AM' && timeHour === 12) timeHour = 0

      const timeStr = `${String(timeHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`

      const appointment = {
        clientName: clientName.trim(),
        clientContact: clientContact.trim(),
        date: appointmentDate,
        time: timeStr,
        serviceType,
        staffName,
        appointmentType,
      }

      if (selectedAppointmentId) {
        // await appointmentsAPI.update(selectedAppointmentId, appointment)
        alert('Appointment Updated!')
      } else {
        // await appointmentsAPI.add(appointment)
        alert('Appointment Booked!')
      }

      clearFields()
      loadData()
    } catch (error) {
      alert('Error saving appointment: ' + error.message)
    }
  }

  const handleDelete = async () => {
    if (!selectedAppointmentId) {
      alert('Please select an appointment.')
      return
    }

    if (!confirm('Are you sure you want to delete this appointment?')) {
      return
    }

    try {
      // await appointmentsAPI.delete(selectedAppointmentId)
      alert('Appointment Deleted')
      clearFields()
      loadData()
    } catch (error) {
      alert('Error deleting appointment: ' + error.message)
    }
  }

  const handleSelectAppointment = (appointment) => {
    setSelectedAppointmentId(appointment.id)
    setClientName(appointment.clientName)
    setClientContact(appointment.clientContact)
    setAppointmentDate(appointment.date)
    setServiceType(appointment.serviceType)
    setStaffName(appointment.staffName)
    setAppointmentType(appointment.appointmentType)

    const time = appointment.time.split(':')
    let timeHour = parseInt(time[0])
    const timeMinute = time[1]
    let timeAmpm = 'AM'

    if (timeHour === 0) {
      timeHour = 12
    } else if (timeHour === 12) {
      timeAmpm = 'PM'
    } else if (timeHour > 12) {
      timeHour -= 12
      timeAmpm = 'PM'
    }

    setHour(timeHour.toString())
    setMinute(timeMinute)
    setAmpm(timeAmpm)
  }

  const clearFields = () => {
    setClientName('')
    setClientContact('')
    setAppointmentDate('')
    setHour('')
    setMinute('')
    setAmpm('AM')
    setServiceType('')
    setStaffName('')
    setAppointmentType('Walk-in')
    setSelectedAppointmentId(null)
  }

  const handleRefresh = () => {
    clearFields()
    setSearchName('')
    setDateFilter('All')
    loadData()
  }

  const hours = Array.from({ length: 12 }, (_, i) => i + 1)
  const minutes = Array.from({ length: 4 }, (_, i) => i * 15)
  const uniqueDates = ['All', 'Today', 'This Week', ...new Set(appointments.map(a => a.date))]

  return (
    <div className="appointments-container">
      <h2 className="page-title">Appointments</h2>

      <div className="appointments-content">
        <div className="appointments-form">
          <div className="form-group">
            <label>Client Name</label>
            <input
              type="text"
              list="customers-list"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Enter client name"
            />
            <datalist id="customers-list">
              {customers.map(c => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label>Client Contact</label>
            <input
              type="text"
              value={clientContact}
              onChange={(e) => setClientContact(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
            />
          </div>

          <div className="form-group time-group">
            <label>Time</label>
            <div className="time-inputs">
              <select value={hour} onChange={(e) => setHour(e.target.value)}>
                <option value="">Hour</option>
                {hours.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
              <select value={minute} onChange={(e) => setMinute(e.target.value)}>
                <option value="">Min</option>
                {minutes.map(m => (
                  <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
                ))}
              </select>
              <select value={ampm} onChange={(e) => setAmpm(e.target.value)}>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Service Type</label>
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="">Select Service</option>
              {services.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Staff Name</label>
            <select value={staffName} onChange={(e) => setStaffName(e.target.value)}>
              <option value="">Select Staff</option>
              {staff.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Appointment Type</label>
            <select value={appointmentType} onChange={(e) => setAppointmentType(e.target.value)}>
              <option value="Walk-in">Walk-in</option>
              <option value="Wedding">Wedding</option>
            </select>
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={handleAddAppointment}>
              {selectedAppointmentId ? 'Update' : 'Add'} Appointment
            </button>
            <button className="btn-danger" onClick={handleDelete} disabled={!selectedAppointmentId}>
              Delete
            </button>
            <button className="btn-secondary" onClick={handleRefresh}>
              Refresh
            </button>
          </div>
        </div>

        <div className="appointments-list">
          <div className="filters">
            <input
              type="text"
              placeholder="Search by client name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="search-input"
            />
            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              {uniqueDates.map(date => (
                <option key={date} value={date}>{date}</option>
              ))}
            </select>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Client Name</th>
                <th>Contact</th>
                <th>Service</th>
                <th>Staff</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map(appointment => (
                <tr
                  key={appointment.id}
                  onClick={() => handleSelectAppointment(appointment)}
                  className={selectedAppointmentId === appointment.id ? 'selected' : ''}
                >
                  <td>{appointment.date}</td>
                  <td>{appointment.time.substring(0, 5)}</td>
                  <td>{appointment.clientName}</td>
                  <td>{appointment.clientContact}</td>
                  <td>{appointment.serviceType}</td>
                  <td>{appointment.staffName}</td>
                  <td>{appointment.appointmentType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Appointments

