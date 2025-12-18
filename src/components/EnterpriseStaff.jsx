import React, { useState, useEffect } from 'react'
import { XIcon, PlusIcon, SearchIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import LoadingSpinner from './LoadingSpinner'
import EmptyState from './EmptyState'
import ConfirmationModal from './ConfirmationModal'
import '../styles/StaffEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseStaff() {
  const { success, error, info } = useNotification()
  const [staff, setStaff] = useState([])
  const [filteredStaff, setFilteredStaff] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, staffId: null, staff: null })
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

  useEffect(() => {
    filterStaff()
  }, [staff, searchQuery])

  const loadStaff = async () => {
    try {
      setLoading(true)
      const { staffAPI } = await import('../services/api')
      const response = await staffAPI.getAll(searchQuery)
      
      console.log('Staff API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Staff Data:', data)
        const staffData = Array.isArray(data) ? data.map(s => ({
          id: s.id,
          name: s.name,
          phone: s.phone,
          email: s.email || '',
          role: s.role || '',
          nic: s.nic || '',
          address: s.address || '',
          commission: parseFloat(s.commission || 0),
          totalEarnings: parseFloat(s.total_earnings || 0),
          isActive: s.is_active !== undefined ? s.is_active : true,
        })) : []
        console.log('Processed Staff Data:', staffData)
        setStaff(staffData)
      } else {
        console.warn('Staff API returned unsuccessful response:', response)
        setStaff([])
      }
    } catch (err) {
      console.error('Error loading staff:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load staff: ' + (err.message || 'Unknown error'))
      setStaff([])
    } finally {
      setLoading(false)
    }
  }

  const filterStaff = () => {
    if (!searchQuery.trim()) {
      setFilteredStaff(staff)
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const filtered = staff.filter(member =>
      member.name.toLowerCase().includes(query) ||
      member.phone.includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query)
    )
    setFilteredStaff(filtered)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.phone) {
      error('Please fill in required fields (Name, Phone)')
      return
    }

    try {
      const { staffAPI } = await import('../services/api')
      
      if (editingId) {
        const response = await staffAPI.update(editingId, formData)
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Staff member "${formData.name}" updated successfully`)
          loadStaff()
        }
      } else {
        const response = await staffAPI.add(formData)
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Staff member "${formData.name}" added successfully`)
          loadStaff()
        }
      }
      setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
      setShowForm(false)
      setEditingId(null)
    } catch (err) {
      console.error('Error saving staff:', err)
      error(err.message || 'Failed to save staff member. Please check console for details.')
    }
  }

  const handleEdit = (member) => {
    playSoundIfEnabled('click')
    setFormData(member)
    setEditingId(member.id)
    setShowForm(true)
    info(`Editing staff member: ${member.name}`)
  }

  const handleDelete = (id) => {
    const member = staff.find(s => s.id === id)
    setDeleteModal({
      isOpen: true,
      staffId: id,
      staff: member
    })
  }

  const confirmDelete = async () => {
    const { staffId, staff: staffMember } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { staffAPI } = await import('../services/api')
      const response = await staffAPI.delete(staffId)
      
      if (response.success) {
        success(`Staff member "${staffMember?.name}" deleted successfully`)
        loadStaff()
      }
    } catch (err) {
      console.error('Error deleting staff:', err)
      error('Failed to delete staff member')
    } finally {
      setDeleteModal({ isOpen: false, staffId: null, staff: null })
    }
  }

  return (
    <div className="staff-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Staff Management</h1>
        <p className="page-subtitle">Add, edit, and manage staff members and their details.</p>
      </div>
      <div className="page-header-actions">
        <div className="search-container">
          <SearchIcon className="search-icon" size={16} />
          <input
            type="text"
            className="input search-input"
            placeholder="Search by name & date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            playSoundIfEnabled('click')
            setShowForm(true)
            setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
            setEditingId(null)
            info('Creating new staff member')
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
        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-3xl)', gridColumn: '1 / -1' }}>
            <LoadingSpinner size="large" text="Loading staff members..." />
          </div>
        ) : filteredStaff.length === 0 ? (
          <div style={{ gridColumn: '1 / -1' }}>
            <EmptyState
              icon="👥"
              title={searchQuery ? "No staff members found" : "No staff members yet"}
              message={searchQuery 
                ? `No staff members match "${searchQuery}". Try a different search term.`
                : "Get started by adding your first staff member."
              }
              actionLabel={searchQuery ? undefined : "Add Staff"}
              onAction={searchQuery ? undefined : () => {
                setShowForm(true)
                setFormData({ name: '', phone: '', email: '', role: '', nic: '', address: '' })
                setEditingId(null)
              }}
              type={searchQuery ? 'search' : 'default'}
            />
          </div>
        ) : (
          filteredStaff.map(member => (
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
        ))
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, staffId: null, staff: null })}
        onConfirm={confirmDelete}
        title="Delete Staff Member"
        message={`Are you sure you want to delete staff member "${deleteModal.staff?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default EnterpriseStaff

