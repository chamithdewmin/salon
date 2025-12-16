import React, { useState, useEffect } from 'react'
import { appointmentsAPI, salesAPI, incomeAPI, expensesAPI } from '../services/api'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { format } from 'date-fns'
import { useTheme } from '../context/ThemeContext'
import '../styles/DashboardPage.css'

function Dashboard() {
  const { theme } = useTheme()
  const [stats, setStats] = useState({
    netIncome: 0,
    totalReturn: 0,
    totalAppointments: 0,
    totalRevenue: 0,
  })
  
  const [appointments, setAppointments] = useState([])
  const [revenueData, setRevenueData] = useState([])
  const [serviceDistribution, setServiceDistribution] = useState([])
  const [salesReport, setSalesReport] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  // Theme-aware colors
  const isDark = theme === 'dark'
  const COLORS = isDark 
    ? ['#1a6b3a', '#2d8a4f', '#22c55e', '#4ade80', '#86efac'] // Dark green shades
    : ['#2ea043', '#1b5e20', '#4caf50', '#8bc34a', '#a5d6a7'] // Light green shades
  
  const chartColors = {
    grid: isDark ? '#262626' : '#e0e0e0',
    axis: isDark ? '#a3a3a3' : '#666',
    tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
    tooltipBorder: isDark ? '#262626' : '#e5e5e5',
    tooltipText: isDark ? '#f5f5f5' : '#171717',
    income: isDark ? '#1a6b3a' : '#2ea043',
    expenses: isDark ? '#4ade80' : '#a5d6a7',
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Mock data - replace with actual API calls
      const mockAppointments = [
        { id: 1, clientName: 'John Doe', date: '2024-07-12', time: '10:00', serviceType: 'Haircut', status: 'Completed', code: 'APT001' },
        { id: 2, clientName: 'Jane Smith', date: '2024-07-12', time: '11:00', serviceType: 'Beard Trim', status: 'Pending', code: 'APT002' },
        { id: 3, clientName: 'Bob Johnson', date: '2024-07-12', time: '14:00', serviceType: 'Haircut', status: 'Pending', code: 'APT003' },
        { id: 4, clientName: 'Alice Brown', date: '2024-07-12', time: '15:00', serviceType: 'Hair Wash', status: 'Completed', code: 'APT004' },
        { id: 5, clientName: 'Charlie Wilson', date: '2024-07-12', time: '16:00', serviceType: 'Styling', status: 'Completed', code: 'APT005' },
        { id: 6, clientName: 'Diana Prince', date: '2024-07-12', time: '17:00', serviceType: 'Haircut', status: 'Completed', code: 'APT006' },
        { id: 7, clientName: 'Edward Lee', date: '2024-07-12', time: '18:00', serviceType: 'Beard Trim', status: 'Completed', code: 'APT007' },
      ]

      const mockTransactions = [
        { id: 1, service: 'Haircut', date: 'Jul 12th 2024', status: 'Completed', code: 'SAL001', amount: 500 },
        { id: 2, service: 'Beard Trim', date: 'Jul 12th 2024', status: 'Pending', code: 'SAL002', amount: 300 },
        { id: 3, service: 'Hair Wash', date: 'Jul 12th 2024', status: 'Pending', code: 'SAL003', amount: 200 },
        { id: 4, service: 'Styling', date: 'Jul 12th 2024', status: 'Completed', code: 'SAL004', amount: 800 },
        { id: 5, service: 'Haircut', date: 'Jul 12th 2024', status: 'Completed', code: 'SAL005', amount: 500 },
        { id: 6, service: 'Beard Trim', date: 'Jul 12th 2024', status: 'Completed', code: 'SAL006', amount: 300 },
        { id: 7, service: 'Haircut', date: 'Jul 12th 2024', status: 'Completed', code: 'SAL007', amount: 500 },
      ]

      setAppointments(mockAppointments)
      setTransactions(mockTransactions)
      
      // Calculate statistics
      const totalRevenue = 193000
      const totalExpenses = 15000
      const netIncome = totalRevenue - totalExpenses
      const totalReturn = 32000
      
      setStats({
        netIncome,
        totalReturn,
        totalAppointments: mockAppointments.length,
        totalRevenue,
      })

      // Revenue data for chart (Income vs Expenses)
      setRevenueData([
        { month: 'Jan', income: 45000, expenses: 12000 },
        { month: 'Feb', income: 52000, expenses: 13000 },
        { month: 'Mar', income: 48000, expenses: 14000 },
        { month: 'Apr', income: 55000, expenses: 15000 },
        { month: 'May', income: 60000, expenses: 16000 },
        { month: 'Jun', income: 58000, expenses: 15000 },
        { month: 'Jul', income: 62000, expenses: 15000 },
      ])

      // Service distribution (donut chart data)
      setServiceDistribution([
        { name: 'Haircut', value: 68, count: 233 },
        { name: 'Beard Trim', value: 23, count: 79 },
        { name: 'Styling', value: 9, count: 31 },
      ])

      // Sales report data
      setSalesReport([
        { name: 'Services Available', value: 15, color: isDark ? '#4ade80' : '#a5d6a7' },
        { name: 'Active Appointments', value: 23, color: isDark ? '#1a6b3a' : '#2ea043' },
        { name: 'Completed Today', value: 48, color: isDark ? '#22c55e' : '#4caf50' },
      ])

      setLoading(false)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setLoading(false)
    }
  }

  const getServiceIcon = (service) => {
    const icons = {
      'Haircut': '✂️',
      'Beard Trim': '🧔',
      'Hair Wash': '💧',
      'Styling': '✨',
      'Premium Haircut': '💇',
      'Haircut & Beard': '👨',
    }
    return icons[service] || '💇'
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return '#2ea043'
      case 'Pending': return '#ff9800'
      case 'Cancelled': return '#f44336'
      default: return '#999'
    }
  }

  const totalViewCount = serviceDistribution.reduce((sum, item) => sum + item.count, 0)

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="dashboard-header-bar">
        <div className="header-left">
          <h2>Salon Admin</h2>
        </div>
        <div className="header-center">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Search anything in Salon Magical..." />
          </div>
        </div>
        <div className="header-right">
          <button className="icon-btn" title="Calendar">📅</button>
          <button className="icon-btn notification-btn" title="Notifications">
            🔔
            <span className="notification-badge">3</span>
          </button>
          <button className="icon-btn" title="Help">❓</button>
          <button className="add-product-btn">
            <span>+</span> Add new service
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Title Section */}
        <div className="dashboard-title-section">
          <div>
            <h1>Dashboard</h1>
            <p>An any way to manage salon operations with care and precision.</p>
          </div>
          <div className="date-range">
            <span>📅</span>
            <span>January 2024 - July 2024</span>
            <span>▼</span>
          </div>
        </div>

        {/* Update Card */}
        <div className="update-card">
          <div className="update-label">Update</div>
          <div className="update-content">
            <div className="update-date">Feb 12th 2024</div>
            <div className="update-text">
              Salon revenue increased <strong>40%</strong> in 1 week
            </div>
            <a href="#" className="update-link">See Statistics &gt;</a>
          </div>
        </div>

        {/* Stats Cards Row */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #2ea043 0%, #1b5e20 100%)' }}>
                💰
              </div>
            </div>
            <div className="stat-title">Net Income</div>
            <div className="stat-value">Rs. {stats.netIncome.toLocaleString()}</div>
            <div className="stat-trend positive">
              <span>↑</span> +35% from last month
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)' }}>
                📊
              </div>
            </div>
            <div className="stat-title">Total Return</div>
            <div className="stat-value">Rs. {stats.totalReturn.toLocaleString()}</div>
            <div className="stat-trend negative">
              <span>↓</span> -24% from last month
            </div>
          </div>

          <div className="stat-card performance-card">
            <div className="stat-title">Total View Performance</div>
            <div className="performance-chart-container">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={serviceDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                  >
                    {serviceDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      border: `1px solid ${chartColors.tooltipBorder}`,
                      borderRadius: '8px',
                      color: chartColors.tooltipText,
                    }}
                    labelStyle={{ color: chartColors.tooltipText }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="performance-center-text">
                <div className="performance-total">Total Count</div>
                <div className="performance-number">{totalViewCount}K</div>
              </div>
            </div>
            <div className="performance-tips">
              <p>Here are some tips on how to improve your score.</p>
              <button className="guide-btn">
                <span>📖</span> Guide Views
              </button>
            </div>
            <div className="performance-legend">
              {serviceDistribution.map((item, index) => (
                <div key={item.name} className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Transaction and Revenue Row */}
        <div className="content-row">
          <div className="transaction-card">
            <div className="card-title">Transaction</div>
            <div className="transaction-list">
              {transactions.map(transaction => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-icon">{getServiceIcon(transaction.service)}</div>
                  <div className="transaction-details">
                    <div className="transaction-name">{transaction.service}</div>
                    <div className="transaction-date">{transaction.date}</div>
                  </div>
                  <div className="transaction-status" style={{ color: getStatusColor(transaction.status) }}>
                    {transaction.status}
                  </div>
                  <div className="transaction-code">{transaction.code}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="revenue-card">
            <div className="card-title">Revenue</div>
            <div className="revenue-legend">
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: chartColors.income }}></span>
                <span>Income</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: chartColors.expenses }}></span>
                <span>Expenses</span>
              </div>
            </div>
            <div className="revenue-value">
              Rs. {stats.totalRevenue.toLocaleString()}
              <span className="revenue-trend positive">↑ +35% from last month</span>
            </div>
            <div className="revenue-chart">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={revenueData}>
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
                  <Bar dataKey="income" fill={chartColors.income} radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expenses" fill={chartColors.expenses} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sales Report Row */}
        <div className="content-row">
          <div className="sales-report-card">
            <div className="card-title">Sales Report</div>
            <div className="sales-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={salesReport} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis 
                    type="number" 
                    stroke={chartColors.axis} 
                    tick={{ fill: chartColors.axis, fontSize: 12 }} 
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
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
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {salesReport.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="upgrade-card">
            <div className="upgrade-icon">📊</div>
            <div className="upgrade-content">
              <h3>Level up your salon managing to the next level.</h3>
              <p>An any way to manage salon operations with care and precision.</p>
              <button className="upgrade-btn">Update to Salon Magical+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

