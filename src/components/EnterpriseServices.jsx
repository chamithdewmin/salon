import React, { useState, useEffect } from 'react'
import { XIcon, EditIcon, TrashIcon, PlusIcon, SearchIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import ConfirmationModal from './ConfirmationModal'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'
import '../styles/ServicesEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseServices() {
  const { success, error, info } = useNotification()
  const [services, setServices] = useState([])
  const [filteredServices, setFilteredServices] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, serviceId: null, service: null })
  const [formErrors, setFormErrors] = useState({})
  const [formData, setFormData] = useState({ name: '', price: '', category: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    filterServices()
  }, [services, searchQuery])

  const loadServices = async () => {
    try {
      setLoading(true)
      const { servicesAPI } = await import('../services/api')
      const response = await servicesAPI.getAll(searchQuery)
      
      console.log('Services API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Services Data:', data)
        const servicesData = Array.isArray(data) ? data.map(s => ({
          id: s.id,
          name: s.name,
          price: parseFloat(s.price),
          category: s.category || '',
        })) : []
        console.log('Processed Services Data:', servicesData)
        setServices(servicesData)
      } else {
        console.warn('Services API returned unsuccessful response:', response)
        setServices([])
      }
    } catch (err) {
      console.error('Error loading services:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load services: ' + (err.message || 'Unknown error'))
      setServices([])
    } finally {
      setLoading(false)
    }
  }

  const filterServices = () => {
    if (!searchQuery.trim()) {
      setFilteredServices(services)
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const filtered = services.filter(service =>
      service.name.toLowerCase().includes(query) ||
      service.category.toLowerCase().includes(query) ||
      service.price.toString().includes(query)
    )
    setFilteredServices(filtered)
  }

  // Form validation
  const validateForm = () => {
    const errors = {}
    if (!formData.name.trim()) {
      errors.name = 'Service name is required'
    }
    if (!formData.price || Number(formData.price) <= 0) {
      errors.price = 'Please enter a valid price (greater than 0)'
    }
    if (!formData.category) {
      errors.category = 'Category is required'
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
      const { servicesAPI } = await import('../services/api')
      
      if (editingId) {
        const response = await servicesAPI.update(editingId, {
          name: formData.name,
          price: Number(formData.price),
          category: formData.category,
        })
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Service "${formData.name}" updated successfully`)
          loadServices()
        }
      } else {
        const response = await servicesAPI.add({
          name: formData.name,
          price: Number(formData.price),
          category: formData.category,
        })
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Service "${formData.name}" added successfully`)
          loadServices()
        }
      }
      setFormData({ name: '', price: '', category: '' })
      setShowForm(false)
      setEditingId(null)
    } catch (err) {
      console.error('Error saving service:', err)
      error(err.message || 'Failed to save service. Please check console for details.')
    }
  }

  const handleEdit = (service) => {
    playSoundIfEnabled('click')
    setFormData(service)
    setEditingId(service.id)
    setShowForm(true)
    info(`Editing service: ${service.name}`)
  }

  const handleDelete = (id) => {
    const service = services.find(s => s.id === id)
    setDeleteModal({
      isOpen: true,
      serviceId: id,
      service: service
    })
  }

  const confirmDelete = async () => {
    const { serviceId, service } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { servicesAPI } = await import('../services/api')
      const response = await servicesAPI.delete(serviceId)
      
      if (response.success) {
        success(`Service "${service?.name}" deleted successfully`)
        loadServices()
      }
    } catch (err) {
      console.error('Error deleting service:', err)
      error('Failed to delete service')
    } finally {
      setDeleteModal({ isOpen: false, serviceId: null, service: null })
    }
  }

  return (
    <div className="services-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Services</h1>
        <p className="page-subtitle">Manage your salon services, pricing, and categories.</p>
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
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              title="Clear search"
            >
              <XIcon size={16} />
            </button>
          )}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            playSoundIfEnabled('click')
            setShowForm(true)
            setFormData({ name: '', price: '', category: '' })
            setEditingId(null)
            info('Creating new service')
          }}
        >
          <PlusIcon size={16} style={{ marginRight: '4px' }} />
          Add Service
        </button>
      </div>

      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">{editingId ? 'Edit Service' : 'New Service'}</h3>
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                setShowForm(false)
                setFormData({ name: '', price: '', category: '' })
                setEditingId(null)
              }}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Service Name <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  className={`input ${formErrors.name ? 'input-error' : ''}`}
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value })
                    if (formErrors.name) {
                      setFormErrors({ ...formErrors, name: '' })
                    }
                  }}
                  placeholder="Enter service name"
                  aria-invalid={!!formErrors.name}
                  aria-describedby={formErrors.name ? 'name-error' : undefined}
                />
                {formErrors.name && (
                  <span id="name-error" className="form-error">{formErrors.name}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Price (Rs.) <span className="required-asterisk">*</span>
                </label>
                <input
                  type="number"
                  className={`input ${formErrors.price ? 'input-error' : ''}`}
                  value={formData.price}
                  onChange={(e) => {
                    setFormData({ ...formData, price: e.target.value })
                    if (formErrors.price) {
                      setFormErrors({ ...formErrors, price: '' })
                    }
                  }}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  aria-invalid={!!formErrors.price}
                  aria-describedby={formErrors.price ? 'price-error' : undefined}
                />
                {formErrors.price && (
                  <span id="price-error" className="form-error">{formErrors.price}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Category <span className="required-asterisk">*</span>
                </label>
                <select
                  className={`input ${formErrors.category ? 'input-error' : ''}`}
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value })
                    if (formErrors.category) {
                      setFormErrors({ ...formErrors, category: '' })
                    }
                  }}
                  aria-invalid={!!formErrors.category}
                  aria-describedby={formErrors.category ? 'category-error' : undefined}
                >
                  <option value="">Select category</option>
                  <option value="Hair">Hair</option>
                  <option value="Beard">Beard</option>
                  <option value="Facial">Facial</option>
                  <option value="Spa">Spa</option>
                </select>
                {formErrors.category && (
                  <span id="category-error" className="form-error">{formErrors.category}</span>
                )}
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Create'} Service
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Services</h3>
          <span className="card-subtitle">
            {filteredServices.length} {searchQuery ? 'filtered' : 'total'} services
          </span>
        </div>
        <div className="card-body">
          <table className="table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                    <LoadingSpinner size="large" text="Loading services..." />
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: 0, border: 'none' }}>
                    <EmptyState
                      icon="✂️"
                      title={searchQuery ? "No services found" : "No services yet"}
                      message={searchQuery 
                        ? `No services match "${searchQuery}". Try a different search term.`
                        : "Get started by adding your first service."
                      }
                      actionLabel={searchQuery ? undefined : "Add Service"}
                      onAction={searchQuery ? undefined : () => {
                        setShowForm(true)
                        setFormData({ name: '', price: '', category: '' })
                        setEditingId(null)
                      }}
                      type={searchQuery ? 'search' : 'default'}
                    />
                  </td>
                </tr>
              ) : (
                filteredServices.map(service => (
                <tr key={service.id}>
                  <td>
                    <div className="table-cell-primary">{service.name}</div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{service.category}</span>
                  </td>
                  <td>
                    <div className="table-cell-primary">Rs. {service.price.toLocaleString()}</div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-ghost btn-sm"
                        onClick={() => handleEdit(service)}
                        title="Edit"
                      >
                        <EditIcon size={16} />
                      </button>
                      <button
                        className="btn-ghost btn-sm"
                        onClick={() => handleDelete(service.id)}
                        title="Delete"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, serviceId: null, service: null })}
        onConfirm={confirmDelete}
        title="Delete Service"
        message={`Are you sure you want to delete service "${deleteModal.service?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default EnterpriseServices

