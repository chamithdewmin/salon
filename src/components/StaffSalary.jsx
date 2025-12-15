import React, { useState, useEffect } from 'react'
import { staffAPI, incomeAPI } from '../services/api'
import '../styles/StaffSalary.css'

function StaffSalary() {
  const [staff, setStaff] = useState([])
  const [selectedStaff, setSelectedStaff] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [salaryData, setSalaryData] = useState(null)

  useEffect(() => {
    loadStaff()
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    setStartDate(firstDay.toISOString().split('T')[0])
    setEndDate(today.toISOString().split('T')[0])
  }, [])

  const loadStaff = async () => {
    try {
      // Mock data - replace with actual API call
      // const data = await staffAPI.getAll()
      // setStaff(data)
      setStaff([
        { id: 1, name: 'Owner' },
        { id: 2, name: 'John Doe' },
      ])
    } catch (error) {
      alert('Error loading staff: ' + error.message)
    }
  }

  const calculateSalary = async () => {
    if (!selectedStaff || !startDate || !endDate) {
      alert('Please select staff and date range.')
      return
    }

    try {
      // Mock calculation - replace with actual API call
      // const income = await incomeAPI.getAll()
      // Filter by staff and date range
      // Calculate salary (50% of income for non-owner staff)
      
      setSalaryData({
        staffName: selectedStaff,
        period: `${startDate} to ${endDate}`,
        totalIncome: 0,
        salary: 0,
      })
    } catch (error) {
      alert('Error calculating salary: ' + error.message)
    }
  }

  return (
    <div className="staff-salary-container">
      <h2 className="page-title">Staff Salary</h2>

      <div className="salary-content">
        <div className="salary-form">
          <h3>Calculate Salary</h3>
          <div className="form-group">
            <label>Staff</label>
            <select value={selectedStaff} onChange={(e) => setSelectedStaff(e.target.value)}>
              <option value="">Select Staff</option>
              {staff.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <button className="btn-primary" onClick={calculateSalary}>
            Calculate Salary
          </button>
        </div>

        {salaryData && (
          <div className="salary-result">
            <h3>Salary Details</h3>
            <div className="salary-info">
              <div className="info-row">
                <span>Staff:</span>
                <span>{salaryData.staffName}</span>
              </div>
              <div className="info-row">
                <span>Period:</span>
                <span>{salaryData.period}</span>
              </div>
              <div className="info-row">
                <span>Total Income:</span>
                <span>Rs. {salaryData.totalIncome.toFixed(2)}</span>
              </div>
              <div className="info-row total">
                <span>Salary:</span>
                <span>Rs. {salaryData.salary.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StaffSalary

