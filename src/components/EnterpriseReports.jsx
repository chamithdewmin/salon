import React, { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import '../styles/ReportsEnterprise.css'
import '../styles/GlobalEnterprise.css'
import '../styles/ChartTheme.css'

function EnterpriseReports() {
  const { theme } = useTheme()
  const [reportType, setReportType] = useState('sales')
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  })

  // Theme-aware colors
  const isDark = theme === 'dark'
  const chartColors = {
    grid: isDark ? '#262626' : '#e5e5e5',
    axis: isDark ? '#a3a3a3' : '#737373',
    bar1: isDark ? '#1a6b3a' : '#171717',
    bar2: isDark ? '#2d8a4f' : '#737373',
    tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
    tooltipBorder: isDark ? '#262626' : '#e5e5e5',
    tooltipText: isDark ? '#f5f5f5' : '#171717',
  }

  const salesData = [
    { month: 'Jan', sales: 45000, revenue: 42000 },
    { month: 'Feb', sales: 52000, revenue: 48000 },
    { month: 'Mar', sales: 48000, revenue: 45000 },
    { month: 'Apr', sales: 55000, revenue: 52000 },
    { month: 'May', sales: 60000, revenue: 58000 },
    { month: 'Jun', sales: 58000, revenue: 55000 },
    { month: 'Jul', sales: 62000, revenue: 60000 },
  ]

  const staffPerformance = [
    { name: 'John Smith', appointments: 45, revenue: 22500, rating: 4.8 },
    { name: 'Jane Doe', appointments: 38, revenue: 19000, rating: 4.6 },
    { name: 'Bob Johnson', appointments: 32, revenue: 16000, rating: 4.5 },
  ]

  return (
    <div className="reports-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Generate detailed reports and analytics for your business.</p>
      </div>
      <div className="page-header-actions">
        <div className="report-filters">
          <select
            className="input input-sm"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="sales">Sales Report</option>
            <option value="staff">Staff Performance</option>
            <option value="revenue">Revenue Analysis</option>
          </select>
          <input
            type="date"
            className="input input-sm"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
          />
          <input
            type="date"
            className="input input-sm"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
          />
          <button className="btn btn-primary">Generate Report</button>
        </div>
      </div>

      {reportType === 'sales' && (
        <>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Sales Report</h3>
              <span className="card-subtitle">Monthly sales and revenue</span>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis 
                    dataKey="month" 
                    stroke={chartColors.axis} 
                    tick={{ fill: chartColors.axis, fontSize: 12 }} 
                  />
                  <YAxis 
                    stroke={chartColors.axis} 
                    tick={{ fill: chartColors.axis, fontSize: 12 }} 
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      border: `1px solid ${chartColors.tooltipBorder}`,
                      borderRadius: '8px',
                      color: chartColors.tooltipText,
                    }}
                    labelStyle={{ color: chartColors.tooltipText }}
                  />
                  <Bar dataKey="sales" fill={chartColors.bar1} radius={[8, 8, 0, 0]} />
                  <Bar dataKey="revenue" fill={chartColors.bar2} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {reportType === 'staff' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Staff Performance</h3>
            <span className="card-subtitle">Individual performance metrics</span>
          </div>
          <div className="card-body">
            <table className="table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Appointments</th>
                  <th>Revenue</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {staffPerformance.map((staff, index) => (
                  <tr key={index}>
                    <td>
                      <div className="table-cell-primary">{staff.name}</div>
                    </td>
                    <td>
                      <div className="table-cell-primary">{staff.appointments}</div>
                    </td>
                    <td>
                      <div className="table-cell-primary">Rs. {staff.revenue.toLocaleString()}</div>
                    </td>
                    <td>
                      <div className="table-cell-primary">{staff.rating} ⭐</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default EnterpriseReports

