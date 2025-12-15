import React, { useState, useEffect } from 'react'
import { XIcon, PlusIcon } from './icons/Icons'
import '../styles/StaffEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseStaff() {
  const [staff, setStaff] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role: '',
    nic: '',
    address: '',
  })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    loadStaff()
  }, [])

  const loadStaff = () => {
    setStaff([
      {
        id: 1,
        name: 'John Smith',
        phone: '0771234567',
        email: 'john@salon.com',
        role: 'Senior Stylist',
        nic: '123456789V',
        address: 'Colombo',
        commission: 50,
        totalEarnings: 45000,
      },
      {
        id: 2,
        name: 'Jane Doe',
        phone: '0772345678',
        email: 'jane@salon.com',
        role: 'Stylist',
        nic: '234567890V',
        address: 'Kandy',
        commission: 40,
        totalEarnings: 32000,
      },
    ])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingId) {
      setStaff(staff.map(s => s.id === editingId ? { ...s, ...formData } : s))
    } else {
      setStaff([...staff, { id: Date.now(), ...formData, commission: 0, totalEarnings: 0 }])
    }
    setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
    setShowForm(false)
    setEditingId(null)
  }

  const handleEdit = (member) => {
    setFormData(member)
    setEditingId(member.id)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this staff member?')) {
      setStaff(staff.filter(s => s.id !== id))
    }
  }

  return (
    <div className="staff-enterprise">
      <div className="page-header-actions">
        <div>
          <h2 className="page-title">Staff Management</h2>
          <p className="page-subtitle">Manage staff members, roles, and performance</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(true)
            setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
            setEditingId(null)
          }}
        >
          <PlusIcon size={16} style={{ marginRight: '4px' }} />
          Add Staff
        </button>
      </div>

      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">{editingId ? 'Edit Staff' : 'New Staff Member'}</h3>
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                setShowForm(false)
                setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
                setEditingId(null)
              }}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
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
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="input"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                >
                  <option value="">Select role</option>
                  <option value="Senior Stylist">Senior Stylist</option>
                  <option value="Stylist">Stylist</option>
                  <option value="Junior Stylist">Junior Stylist</option>
                  <option value="Assistant">Assistant</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">NIC</label>
                <input
                  type="text"
                  className="input"
                  value={formData.nic}
                  onChange={(e) => setFormData({ ...formData, nic: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  className="input"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Create'} Staff
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="staff-grid">
        {staff.map(member => (
          <div key={member.id} className="staff-card-enterprise card">
            <div className="staff-card-header">
              <h4 className="staff-card-name">{member.name}</h4>
              <p className="staff-card-role">{member.role}</p>
            </div>
            <div className="staff-card-body">
              <div className="staff-detail-row">
                <span className="staff-detail-label">PHONE</span>
                <span className="staff-detail-value">{member.phone}</span>
              </div>
              <div className="staff-detail-row">
                <span className="staff-detail-label">EMAIL</span>
                <span className="staff-detail-value">{member.email}</span>
              </div>
              <div className="staff-detail-row">
                <span className="staff-detail-label">COMMISSION</span>
                <span className="staff-detail-value">{member.commission}%</span>
              </div>
              <div className="staff-detail-row">
                <span className="staff-detail-label">TOTAL EARNINGS</span>
                <span className="staff-detail-value">Rs. {member.totalEarnings.toLocaleString()}</span>
              </div>
            </div>
            <div className="staff-card-footer">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleEdit(member)}
              >
                Edit
              </button>
              <button
                className="btn btn-ghost btn-sm staff-delete-btn"
                onClick={() => handleDelete(member.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default EnterpriseStaff

