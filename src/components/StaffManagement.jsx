import React, { useState, useEffect } from 'react'
import { staffAPI } from '../services/api'
import '../styles/StaffManagement.css'

function StaffManagement() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [nic, setNic] = useState('')
  const [address, setAddress] = useState('')
  const [staff, setStaff] = useState([])
  const [selectedStaff, setSelectedStaff] = useState(null)

  useEffect(() => {
    loadStaff()
  }, [])

  const loadStaff = async () => {
    try {
      // Mock data - replace with actual API call
      // const data = await staffAPI.getAll()
      // setStaff(data)
      setStaff([
        { id: 1, name: 'John Doe', phone: '0771234567', nic: '123456789V', address: 'Colombo' },
      ])
    } catch (error) {
      alert('Error loading staff: ' + error.message)
    }
  }

  const handleAdd = async () => {
    if (!name || !phone || !nic || !address) {
      alert('Fill in all fields.')
      return
    }

    try {
      // await staffAPI.add({ name: name.trim(), phone: phone.trim(), nic: nic.trim(), address: address.trim() })
      alert('Staff added.')
      clearForm()
      loadStaff()
    } catch (error) {
      alert('Error adding staff: ' + error.message)
    }
  }

  const handleUpdate = async () => {
    if (!selectedStaff) {
      alert('Select a staff member to update.')
      return
    }

    if (!name || !phone || !nic || !address) {
      alert('Fill in all fields.')
      return
    }

    try {
      // await staffAPI.update(selectedStaff.id, { name: name.trim(), phone: phone.trim(), nic: nic.trim(), address: address.trim() })
      alert('Staff updated.')
      clearForm()
      loadStaff()
    } catch (error) {
      alert('Error updating staff: ' + error.message)
    }
  }

  const handleDelete = async () => {
    if (!selectedStaff) {
      alert('Select a staff member to delete.')
      return
    }

    if (!confirm('Are you sure you want to delete this staff member?')) {
      return
    }

    try {
      // await staffAPI.delete(selectedStaff.id)
      alert('Staff deleted.')
      clearForm()
      loadStaff()
    } catch (error) {
      alert('Error deleting staff: ' + error.message)
    }
  }

  const handleSelectStaff = (staffMember) => {
    setSelectedStaff(staffMember)
    setName(staffMember.name)
    setPhone(staffMember.phone)
    setNic(staffMember.nic)
    setAddress(staffMember.address)
  }

  const clearForm = () => {
    setName('')
    setPhone('')
    setNic('')
    setAddress('')
    setSelectedStaff(null)
  }

  const handleRefresh = () => {
    clearForm()
    loadStaff()
  }

  return (
    <div className="staff-management-container">
      <h2 className="page-title">Staff Management</h2>

      <div className="staff-management-content">
        <div className="staff-form">
          <h3>{selectedStaff ? 'Update Staff' : 'Add Staff'}</h3>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter staff name"
            />
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-group">
            <label>NIC</label>
            <input
              type="text"
              value={nic}
              onChange={(e) => setNic(e.target.value)}
              placeholder="Enter NIC number"
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter address"
            />
          </div>

          <div className="form-actions">
            {selectedStaff ? (
              <button className="btn-primary" onClick={handleUpdate}>
                Update Staff
              </button>
            ) : (
              <button className="btn-primary" onClick={handleAdd}>
                Add Staff
              </button>
            )}
            <button className="btn-danger" onClick={handleDelete} disabled={!selectedStaff}>
              Delete Staff
            </button>
            <button className="btn-secondary" onClick={handleRefresh}>
              Refresh
            </button>
          </div>
        </div>

        <div className="staff-list">
          <h3>Staff List</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>NIC</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(staffMember => (
                <tr
                  key={staffMember.id}
                  onClick={() => handleSelectStaff(staffMember)}
                  className={selectedStaff?.id === staffMember.id ? 'selected' : ''}
                >
                  <td>{staffMember.id}</td>
                  <td>{staffMember.name}</td>
                  <td>{staffMember.phone}</td>
                  <td>{staffMember.nic}</td>
                  <td>{staffMember.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default StaffManagement

