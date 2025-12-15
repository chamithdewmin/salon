import React, { useState, useEffect } from 'react'
import { servicesAPI } from '../services/api'
import '../styles/Services.css'

function Services() {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState(null)

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      // Mock data - replace with actual API call
      // const data = await servicesAPI.getAll()
      // setServices(data)
      setServices([
        { id: 1, name: 'Haircut', price: 500 },
        { id: 2, name: 'Beard Trim', price: 300 },
      ])
    } catch (error) {
      alert('Error loading services: ' + error.message)
    }
  }

  const handleAdd = async () => {
    if (!name || !price) {
      alert('Fill in all fields.')
      return
    }

    try {
      const priceValue = parseFloat(price)
      if (isNaN(priceValue) || priceValue <= 0) {
        alert('Enter a valid price.')
        return
      }

      // await servicesAPI.add({ name: name.trim(), price: priceValue })
      alert('Service added.')
      clearForm()
      loadServices()
    } catch (error) {
      alert('Error adding service: ' + error.message)
    }
  }

  const handleDelete = async () => {
    if (!selectedService) {
      alert('Select a service to delete.')
      return
    }

    if (!confirm('Are you sure you want to delete this service?')) {
      return
    }

    try {
      // await servicesAPI.delete(selectedService.id)
      alert('Service deleted.')
      setSelectedService(null)
      loadServices()
    } catch (error) {
      alert('Error deleting service: ' + error.message)
    }
  }

  const clearForm = () => {
    setName('')
    setPrice('')
    setSelectedService(null)
  }

  const handleRefresh = () => {
    clearForm()
    loadServices()
  }

  return (
    <div className="services-container">
      <h2 className="page-title">Services Management</h2>

      <div className="services-content">
        <div className="services-form">
          <h3>Add Service</h3>
          <div className="form-group">
            <label>Service Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter service name"
            />
          </div>

          <div className="form-group">
            <label>Price (Rs.)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              step="0.01"
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={handleAdd}>
              Add Service
            </button>
            <button className="btn-danger" onClick={handleDelete} disabled={!selectedService}>
              Delete Service
            </button>
            <button className="btn-secondary" onClick={handleRefresh}>
              Refresh
            </button>
          </div>
        </div>

        <div className="services-list">
          <h3>Services List</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price (Rs.)</th>
              </tr>
            </thead>
            <tbody>
              {services.map(service => (
                <tr
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={selectedService?.id === service.id ? 'selected' : ''}
                >
                  <td>{service.id}</td>
                  <td>{service.name}</td>
                  <td>{service.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Services

