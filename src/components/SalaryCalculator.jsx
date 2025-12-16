import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { CalendarIcon } from './icons/Icons'
import '../styles/SalaryCalculator.css'

function SalaryCalculator() {
  const { userRole } = useAuth()
  const isAdmin = userRole === 'admin'
  
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedStaff, setSelectedStaff] = useState('')
  const [salaryData, setSalaryData] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)

  // Mock staff list (in real app, this would come from API)
  const staffList = [
    { id: '1', name: 'John Doe', baseSalary: 5000, hourlyRate: 25 },
    { id: '2', name: 'Jane Smith', baseSalary: 4500, hourlyRate: 22 },
    { id: '3', name: 'Mike Johnson', baseSalary: 5500, hourlyRate: 28 },
  ]

  // Mock appointment/service data (in real app, this would come from API)
  const mockAppointments = [
    { id: 1, staffId: '1', date: '2024-01-15', service: 'Haircut', amount: 50, commission: 0.15 },
    { id: 2, staffId: '1', date: '2024-01-16', service: 'Hair Color', amount: 120, commission: 0.20 },
    { id: 3, staffId: '1', date: '2024-01-17', service: 'Haircut', amount: 50, commission: 0.15 },
    { id: 4, staffId: '2', date: '2024-01-15', service: 'Haircut', amount: 50, commission: 0.15 },
    { id: 5, staffId: '2', date: '2024-01-18', service: 'Styling', amount: 80, commission: 0.18 },
  ]

  const calculateSalary = () => {
    if (!startDate || !endDate) {
      alert('Please select both start and end dates')
      return
    }

    if (isAdmin && !selectedStaff) {
      alert('Please select a staff member')
      return
    }

    setIsCalculating(true)

    // Simulate API call
    setTimeout(() => {
      const staffId = isAdmin ? selectedStaff : '1' // In real app, get current user's ID
      const staff = staffList.find(s => s.id === staffId)
      
      // Filter appointments within date range
      const filteredAppointments = mockAppointments.filter(apt => {
        const aptDate = new Date(apt.date)
        const start = new Date(startDate)
        const end = new Date(endDate)
        return apt.staffId === staffId && aptDate >= start && aptDate <= end
      })

      // Calculate earnings
      const totalEarnings = filteredAppointments.reduce((sum, apt) => {
        return sum + (apt.amount * apt.commission)
      }, 0)

      const baseSalary = staff.baseSalary
      const totalSalary = baseSalary + totalEarnings
      const totalAppointments = filteredAppointments.length
      const totalServices = filteredAppointments.reduce((sum, apt) => sum + apt.amount, 0)

      setSalaryData({
        staffName: staff.name,
        baseSalary,
        totalEarnings,
        totalSalary,
        totalAppointments,
        totalServices,
        appointments: filteredAppointments,
        period: { startDate, endDate }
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
      <div className="salary-header">
        <h1 className="salary-title">Salary Calculator</h1>
        <p className="salary-subtitle">
          {isAdmin ? 'Calculate staff salary for selected period' : 'View your salary for selected period'}
        </p>
      </div>

      <div className="salary-content">
        <div className="salary-filters card">
          <div className="filter-header">
            <h2 className="card-title">Select Period</h2>
            <p className="card-subtitle">Choose date range and staff member to calculate salary</p>
          </div>
          
          <div className="filter-body">
            {isAdmin && (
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
            )}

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
              disabled={isCalculating || (!startDate || !endDate || (isAdmin && !selectedStaff))}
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

        {salaryData && (
          <div className="salary-results">
            <div className="salary-summary card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Salary Summary</h2>
                  <p className="card-subtitle">Detailed breakdown of salary calculation</p>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={handleExport}>
                  Export CSV
                </button>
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

                <div className="salary-breakdown">
                  <div className="breakdown-header">
                    <h3 className="breakdown-title">Salary Breakdown</h3>
                  </div>
                  
                  <div className="breakdown-items">
                    <div className="breakdown-item">
                      <div className="breakdown-content">
                        <div className="breakdown-label">Base Salary</div>
                        <div className="breakdown-description">Fixed monthly salary</div>
                      </div>
                      <div className="breakdown-value">${salaryData.baseSalary.toFixed(2)}</div>
                    </div>
                    
                    <div className="breakdown-item earnings-item">
                      <div className="breakdown-content">
                        <div className="breakdown-label">Commission Earnings</div>
                        <div className="breakdown-description">From {salaryData.totalAppointments} appointment{salaryData.totalAppointments !== 1 ? 's' : ''}</div>
                      </div>
                      <div className="breakdown-value earnings">+ ${salaryData.totalEarnings.toFixed(2)}</div>
                    </div>

                    <div className="breakdown-divider"></div>

                    <div className="breakdown-item total">
                      <div className="breakdown-content">
                        <div className="breakdown-label">Total Salary</div>
                        <div className="breakdown-description">Base + Commission</div>
                      </div>
                      <div className="breakdown-value total">${salaryData.totalSalary.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                <div className="salary-stats">
                  <div className="stat-card">
                    <div className="stat-icon">📅</div>
                    <div className="stat-content">
                      <div className="stat-label">Total Appointments</div>
                      <div className="stat-value">{salaryData.totalAppointments}</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                      <div className="stat-label">Services Value</div>
                      <div className="stat-value">${salaryData.totalServices.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                      <div className="stat-label">Commission Rate</div>
                      <div className="stat-value">
                        {salaryData.totalServices > 0 
                          ? ((salaryData.totalEarnings / salaryData.totalServices) * 100).toFixed(1)
                          : '0'}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {salaryData.appointments.length > 0 && (
              <div className="appointments-list card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Appointment Details</h2>
                    <p className="card-subtitle">{salaryData.appointments.length} appointment{salaryData.appointments.length !== 1 ? 's' : ''} in selected period</p>
                  </div>
                </div>
                <div className="card-body">
                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Service</th>
                          <th>Amount</th>
                          <th>Commission</th>
                          <th>Earnings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salaryData.appointments.map(apt => (
                          <tr key={apt.id}>
                            <td className="table-cell-primary">
                              {new Date(apt.date).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })}
                            </td>
                            <td className="table-cell-primary">{apt.service}</td>
                            <td>${apt.amount.toFixed(2)}</td>
                            <td>
                              <span className="commission-badge">{(apt.commission * 100).toFixed(0)}%</span>
                            </td>
                            <td className="earnings-cell">${(apt.amount * apt.commission).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="table-footer">
                          <td colSpan="4" className="footer-label">Total Earnings</td>
                          <td className="footer-value">${salaryData.totalEarnings.toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default SalaryCalculator
