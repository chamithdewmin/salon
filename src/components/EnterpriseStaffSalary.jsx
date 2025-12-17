import React, { useState, useEffect } from 'react'
import '../styles/StaffSalaryEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseStaffSalary() {
  const [staff, setStaff] = useState([])
  const [selectedStaff, setSelectedStaff] = useState('')
  const [startDate, setStartDate] = useState(new Date(new Date().setDate(1)).toISOString().split('T')[0])
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  const [salaryData, setSalaryData] = useState(null)

  useEffect(() => {
    loadStaff()
  }, [])

  const loadStaff = () => {
    setStaff([
      { id: 1, name: 'John Smith', role: 'Senior Stylist' },
      { id: 2, name: 'Jane Doe', role: 'Stylist' },
      { id: 3, name: 'Bob Johnson', role: 'Junior Stylist' },
    ])
  }

  const calculateSalary = () => {
    if (!selectedStaff) {
      alert('Please select a staff member.')
      return
    }

    const staffMember = staff.find(s => s.id === selectedStaff)
    
    // Mock calculation - 50-50 revenue sharing model
    // In real app, this would fetch appointments/services for the staff member in the date range
    const COMMISSION_RATE = 0.5 // 50% to staff, 50% to salon owner
    
    // Mock: Total service value from appointments
    const mockTotalServicesValue = 45000 // This would come from actual appointments/services
    
    // Calculate: Staff gets 50%, Salon owner gets 50%
    const staffEarnings = mockTotalServicesValue * COMMISSION_RATE
    const salonOwnerEarnings = mockTotalServicesValue * COMMISSION_RATE
    
    setSalaryData({
      staffName: staffMember.name,
      period: `${startDate} to ${endDate}`,
      totalServicesValue: mockTotalServicesValue,
      totalIncome: mockTotalServicesValue, // Total service value
      commission: 50, // 50% commission rate
      salary: staffEarnings, // Staff's share (50%)
      salonOwnerEarnings: salonOwnerEarnings, // Salon owner's share (50%)
    })
  }

  return (
    <div className="staff-salary-enterprise">
      <div className="page-header-actions">
        <div>
          <h2 className="page-title">Staff Salary</h2>
          <p className="page-subtitle">Calculate staff salaries based on 50-50 revenue sharing model</p>
        </div>
      </div>

      <div className="salary-layout">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Calculate Salary</h3>
          </div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Staff Member</label>
                <select
                  className="input"
                  value={selectedStaff}
                  onChange={(e) => setSelectedStaff(e.target.value)}
                >
                  <option value="">Select staff member</option>
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - {s.role}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={calculateSalary}>
                Calculate Salary
              </button>
            </div>
          </div>
        </div>

        {salaryData && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Salary Details</h3>
            </div>
            <div className="card-body">
              <div className="salary-details">
                <div className="detail-item">
                  <span className="detail-label">Staff Member</span>
                  <span className="detail-value">{salaryData.staffName}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Period</span>
                  <span className="detail-value">{salaryData.period}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Service Value</span>
                  <span className="detail-value">Rs. {salaryData.totalServicesValue.toLocaleString()}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Commission Rate</span>
                  <span className="detail-value">{salaryData.commission}%</span>
                </div>
                <div className="detail-item detail-item-total">
                  <span className="detail-label">Staff Earnings (50%)</span>
                  <span className="detail-value">Rs. {salaryData.salary.toLocaleString()}</span>
                </div>
                <div className="detail-item" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '8px' }}>
                  <span className="detail-label">Salon Owner Share (50%)</span>
                  <span className="detail-value">Rs. {salaryData.salonOwnerEarnings.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EnterpriseStaffSalary

