import React, { useState } from 'react'
import { reportsAPI } from '../services/api'
import '../styles/Reports.css'

function Reports() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reportType, setReportType] = useState('sales')
  const [reportData, setReportData] = useState(null)

  React.useEffect(() => {
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    setStartDate(firstDay.toISOString().split('T')[0])
    setEndDate(today.toISOString().split('T')[0])
  }, [])

  const generateReport = async () => {
    if (!startDate || !endDate) {
      alert('Please select date range.')
      return
    }

    try {
      let data
      switch (reportType) {
        case 'sales':
          // data = await reportsAPI.getSalesReport(startDate, endDate)
          break
        case 'income':
          // data = await reportsAPI.getIncomeReport(startDate, endDate)
          break
        case 'expenses':
          // data = await reportsAPI.getExpenseReport(startDate, endDate)
          break
        default:
          break
      }

      setReportData({
        type: reportType,
        startDate,
        endDate,
        total: 0,
        items: [],
      })
    } catch (error) {
      alert('Error generating report: ' + error.message)
    }
  }

  return (
    <div className="reports-container">
      <h2 className="page-title">Reports</h2>

      <div className="reports-content">
        <div className="reports-form">
          <h3>Generate Report</h3>
          <div className="form-group">
            <label>Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option value="sales">Sales Report</option>
              <option value="income">Income Report</option>
              <option value="expenses">Expenses Report</option>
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

          <button className="btn-primary" onClick={generateReport}>
            Generate Report
          </button>
        </div>

        {reportData && (
          <div className="report-result">
            <h3>
              {reportData.type === 'sales' && 'Sales Report'}
              {reportData.type === 'income' && 'Income Report'}
              {reportData.type === 'expenses' && 'Expenses Report'}
            </h3>
            <div className="report-info">
              <div className="info-row">
                <span>Period:</span>
                <span>{reportData.startDate} to {reportData.endDate}</span>
              </div>
              <div className="info-row total">
                <span>Total:</span>
                <span>Rs. {reportData.total.toFixed(2)}</span>
              </div>
            </div>
            {reportData.items.length > 0 && (
              <div className="report-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.items.map((item, index) => (
                      <tr key={index}>
                        <td>{item.date}</td>
                        <td>{item.description}</td>
                        <td>Rs. {item.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Reports

