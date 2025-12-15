import React, { useState, useEffect } from 'react'
import { EditIcon, TrashIcon, PlusIcon } from './icons/Icons'
import '../styles/AppointmentsEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseAppointments() {
  const [view, setView] = useState('list') // 'list' or 'calendar'
  const [appointments, setAppointments] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [filter, setFilter] = useState('all') // 'all', 'today', 'upcoming', 'completed'

  useEffect(() => {
    loadAppointments()
  }, [])

  const loadAppointments = () => {
    // Mock data
    setAppointments([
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
    ])
  }

  const getStatusBadge = (status) => {
    const badges = {
      confirmed: 'badge-success',
      pending: 'badge-warning',
      completed: 'badge-neutral',
      cancelled: 'badge-error',
    }
    return badges[status] || 'badge-neutral'
  }

  return (
    <div className="appointments-enterprise">
      <div className="page-actions">
        <div className="view-toggle">
          <button
            className={`view-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            List View
          </button>
          <button
            className={`view-btn ${view === 'calendar' ? 'active' : ''}`}
            onClick={() => setView('calendar')}
          >
            Calendar
          </button>
        </div>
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
          <button className="btn btn-primary">
            <PlusIcon size={16} style={{ marginRight: '4px' }} />
            New Appointment
          </button>
        </div>
      </div>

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
                        <button className="btn-ghost btn-sm" title="Edit">
                          <EditIcon size={16} />
                        </button>
                        <button className="btn-ghost btn-sm" title="Delete">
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

