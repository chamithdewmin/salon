import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { CalendarIcon } from './icons/Icons'
import '../styles/SalaryCalculator.css'

function SalaryCalculator() {
  const { userRole } = useAuth()
  const isAdmin = userRole === 'admin'
  
  // Initialize end date to today's date
  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }
  
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState(getTodayDate())
  const [selectedStaff, setSelectedStaff] = useState('')
  const [salaryData, setSalaryData] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)
  
  // Update end date to current date whenever component mounts or updates
  useEffect(() => {
    setEndDate(getTodayDate())
  }, [])

  // Commission rate: 50% - 50% revenue sharing model
  const COMMISSION_RATE = 0.5 // 50% to staff, 50% to salon owner

  // Mock staff list (in real app, this would come from API)
  // Note: This is commission-based, no fixed base salary
  const allStaffList = [
    { id: '1', name: 'John Doe' },
    { id: '2', name: 'Jane Smith' },
    { id: '3', name: 'Mike Johnson' },
  ]
  
  // Filter out "Owner" for staff users - they should only see regular staff members
  const staffList = isAdmin 
    ? allStaffList 
    : allStaffList.filter(staff => staff.name.toLowerCase() !== 'owner')

  // Mock appointment/service data (in real app, this would come from API)
  // All services use 50% commission rate (50-50 split)
  const mockAppointments = [
    { id: 1, staffId: '1', date: '2024-01-15', service: 'Haircut', amount: 4000 },
    { id: 2, staffId: '1', date: '2024-01-16', service: 'Hair Color', amount: 8000 },
    { id: 3, staffId: '1', date: '2024-01-17', service: 'Facial', amount: 5000 },
    { id: 4, staffId: '2', date: '2024-01-15', service: 'Haircut', amount: 4000 },
    { id: 5, staffId: '2', date: '2024-01-18', service: 'Styling', amount: 6000 },
  ]

  const calculateSalary = () => {
    if (!startDate || !endDate) {
      alert('Please select both start and end dates')
      return
    }

    if (!selectedStaff) {
      alert('Please select a staff member')
      return
    }

    setIsCalculating(true)

    // Simulate API call
    setTimeout(() => {
      const staffId = selectedStaff
      const staff = staffList.find(s => s.id === staffId)
      
      // Filter appointments within date range
      const filteredAppointments = mockAppointments.filter(apt => {
        const aptDate = new Date(apt.date)
        const start = new Date(startDate)
        const end = new Date(endDate)
        return apt.staffId === staffId && aptDate >= start && aptDate <= end
      })

      // Calculate total service value (100% of all services)
      const totalServicesValue = filteredAppointments.reduce((sum, apt) => sum + apt.amount, 0)
      
      // Calculate staff earnings: 50% of total service value
      const staffEarnings = totalServicesValue * COMMISSION_RATE
      
      // Calculate salon owner earnings: 50% of total service value
      const salonOwnerEarnings = totalServicesValue * COMMISSION_RATE
      
      const totalAppointments = filteredAppointments.length

      setSalaryData({
        staffName: staff.name,
        totalServicesValue,
        staffEarnings,
        salonOwnerEarnings,
        totalIncome: staffEarnings, // Staff's total income
        totalAppointments,
        appointments: filteredAppointments,
        period: { startDate, endDate },
        commissionRate: COMMISSION_RATE
      })

      setIsCalculating(false)
    }, 500)
  }

  const handleExport = () => {
    if (!salaryData) return
    
    const data = {
      Staff: salaryData.staffName,
      Period: `${salaryData.period.startDate} to ${salaryData.period.endDate}`,
      'Base Salary': `$${salaryData.baseSalary.toFixed(2)}`,
      'Commission Earnings': `$${salaryData.totalEarnings.toFixed(2)}`,
      'Total Salary': `$${salaryData.totalSalary.toFixed(2)}`,
      'Total Appointments': salaryData.totalAppointments,
      'Total Services Value': `$${salaryData.totalServices.toFixed(2)}`
    }

    const csv = Object.entries(data).map(([key, value]) => `${key},${value}`).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `salary-${salaryData.staffName}-${startDate}-${endDate}.csv`
    a.click()
  }

  return (
    <div className="salary-calculator">
      <div className="page-header-section">
        <h1 className="page-title">Salary Calculator</h1>
        <p className="page-subtitle">Calculate staff salaries based on commission and revenue sharing.</p>
      </div>
      <div className="revenue-sharing-info" style={{ 
          padding: '12px', 
          backgroundColor: 'var(--color-bg-tertiary)', 
          borderRadius: '8px',
          fontSize: '14px',
          color: 'var(--color-text-secondary)'
        }}>
          <strong>Revenue Sharing Model:</strong> Every service is split 50% to staff member and 50% to salon owner. No fixed base salary.
      </div>

      <div className="salary-content">
        <div className="salary-filters card">
          <div className="filter-header">
            <h2 className="card-title">Select Period</h2>
            <p className="card-subtitle">
              {isAdmin 
                ? 'Choose date range and staff member to calculate salary' 
                : 'Select your name and date range to calculate your salary'}
            </p>
          </div>
          
          <div className="filter-body">
              <div className="form-group">
                <label className="form-label">Staff Member</label>
                <select
                  className="input"
                  value={selectedStaff}
                  onChange={(e) => setSelectedStaff(e.target.value)}
                >
                  <option value="">Select Staff Member</option>
                  {staffList.map(staff => (
                    <option key={staff.id} value={staff.id}>{staff.name}</option>
                  ))}
                </select>
              </div>

            <div className="date-range-group">
              <div className="form-group">
                <label className="form-label">
                  <CalendarIcon size={16} className="label-icon" />
                  Start Date
                </label>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <CalendarIcon size={16} className="label-icon" />
                  End Date
                </label>
                <input
                  type="date"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                />
              </div>
            </div>
          </div>

          <div className="filter-footer">
            <button 
              className="btn btn-primary btn-lg" 
              onClick={calculateSalary}
              disabled={isCalculating || (!startDate || !endDate || !selectedStaff)}
            >
              {isCalculating ? (
                <>
                  <span className="loading-spinner"></span>
                  Calculating...
                </>
              ) : (
                'Calculate Salary'
              )}
            </button>
          </div>
        </div>

        <div className="salary-results-wrapper">
          {salaryData ? (
            <div className="salary-results">
              <div className="salary-summary card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Salary Summary</h2>
                    <p className="card-subtitle">Total income and appointments for selected period</p>
                  </div>
                </div>
                
                <div className="card-body">
                  <div className="summary-info">
                    <div className="info-card">
                      <div className="info-label">Staff Member</div>
                      <div className="info-value">{salaryData.staffName}</div>
                    </div>
                    <div className="info-card">
                      <div className="info-label">Period</div>
                      <div className="info-value">
                        {new Date(salaryData.period.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(salaryData.period.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>

                  <div className="salary-stats">
                    <div className="stat-card">
                      <div className="stat-icon">💰</div>
                      <div className="stat-content">
                        <div className="stat-label">Total Income (Staff)</div>
                        <div className="stat-value">Rs. {salaryData.totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                          50% of Rs. {salaryData.totalServicesValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">📅</div>
                      <div className="stat-content">
                        <div className="stat-label">Total Appointments</div>
                        <div className="stat-value">{salaryData.totalAppointments}</div>
                      </div>
                    </div>
                  </div>

                  {salaryData.totalServicesValue > 0 && isAdmin && (
                    <div className="revenue-breakdown" style={{
                      marginTop: '24px',
                      padding: '16px',
                      backgroundColor: 'var(--color-bg-tertiary)',
                      borderRadius: '8px',
                      border: '1px solid var(--color-border)'
                    }}>
                      <h4 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 600 }}>Revenue Breakdown</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Total Service Value</div>
                          <div style={{ fontSize: '18px', fontWeight: 600 }}>Rs. {salaryData.totalServicesValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Salon Owner Share (50%)</div>
                          <div style={{ fontSize: '18px', fontWeight: 600 }}>Rs. {salaryData.salonOwnerEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="salary-placeholder card">
              <div className="card-body" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <div style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)', opacity: 0.3 }}>💰</div>
                <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 'var(--spacing-sm)' }}>Salary Calculation</h3>
                <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                  Select staff member and date range, then click "Calculate Salary" to view results here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SalaryCalculator
