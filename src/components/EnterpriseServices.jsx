import React, { useState, useEffect } from 'react'
import { XIcon, EditIcon, TrashIcon, PlusIcon, SearchIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import '../styles/ServicesEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseServices() {
  const { success, error, info } = useNotification()
  const [services, setServices] = useState([])
  const [filteredServices, setFilteredServices] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', price: '', category: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    filterServices()
  }, [services, searchQuery])

  const loadServices = () => {
    const servicesData = [
      { id: 1, name: 'Haircut', price: 500, category: 'Hair' },
      { id: 2, name: 'Beard Trim', price: 300, category: 'Beard' },
      { id: 3, name: 'Hair Wash', price: 200, category: 'Hair' },
      { id: 4, name: 'Styling', price: 800, category: 'Hair' },
      { id: 5, name: 'Facial', price: 1200, category: 'Facial' },
    ]
    setServices(servicesData)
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

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.price || !formData.category) {
      error('Please fill in all fields')
      return
    }
    
    if (editingId) {
      playSoundIfEnabled('create')
      setServices(services.map(s => s.id === editingId ? { ...s, ...formData, price: Number(formData.price) } : s))
      success(`Service "${formData.name}" updated successfully`)
    } else {
      playSoundIfEnabled('create')
      setServices([...services, { id: Date.now(), ...formData, price: Number(formData.price) }])
      success(`Service "${formData.name}" added successfully`)
    }
    setFormData({ name: '', price: '', category: '' })
    setShowForm(false)
    setEditingId(null)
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
    if (window.confirm(`Are you sure you want to delete "${service?.name}"?`)) {
      playSoundIfEnabled('delete')
      setServices(services.filter(s => s.id !== id))
      success(`Service "${service?.name}" deleted successfully`)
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
                <label className="form-label">Service Name</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Price (Rs.)</label>
                <input
                  type="number"
                  className="input"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Hair">Hair</option>
                  <option value="Beard">Beard</option>
                  <option value="Facial">Facial</option>
                  <option value="Spa">Spa</option>
                </select>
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
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                    {searchQuery ? 'No services found matching your search.' : 'No services found.'}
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
    </div>
  )
}

export default EnterpriseServices

