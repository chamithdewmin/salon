import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { DollarIcon, ChartIcon, CalendarIcon, UserIcon } from './icons/Icons'
import '../styles/DashboardEnterprise.css'
import '../styles/GlobalEnterprise.css'
import '../styles/ChartTheme.css'

function EnterpriseDashboard() {
  const { theme } = useTheme()
  const [stats, setStats] = useState({
    dailyRevenue: 0,
    monthlySales: 0,
    appointments: 0,
    walkIns: 0,
  })

  const [revenueData, setRevenueData] = useState([])
  const [serviceData, setServiceData] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])

  // Theme-aware colors
  const isDark = theme === 'dark'
  const COLORS = isDark 
    ? ['#1a6b3a', '#2d8a4f', '#22c55e', '#4ade80'] // Dark green shades
    : ['#171717', '#404040', '#737373', '#a3a3a3'] // Gray shades
  
  const chartColors = {
    grid: isDark ? '#262626' : '#e5e5e5',
    axis: isDark ? '#a3a3a3' : '#737373',
    line: isDark ? '#1a6b3a' : '#171717',
    tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
    tooltipBorder: isDark ? '#262626' : '#e5e5e5',
    tooltipText: isDark ? '#f5f5f5' : '#171717',
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    // Mock data
    setStats({
      dailyRevenue: 12500,
      monthlySales: 187500,
      appointments: 24,
      walkIns: 8,
    })

    setRevenueData([
      { day: 'Mon', revenue: 8500 },
      { day: 'Tue', revenue: 10200 },
      { day: 'Wed', revenue: 9800 },
      { day: 'Thu', revenue: 11200 },
      { day: 'Fri', revenue: 14500 },
      { day: 'Sat', revenue: 16800 },
      { day: 'Sun', revenue: 12500 },
    ])

    setServiceData([
      { name: 'Haircut', value: 45, count: 120 },
      { name: 'Beard Trim', value: 28, count: 75 },
      { name: 'Styling', value: 15, count: 40 },
      { name: 'Hair Wash', value: 12, count: 32 },
    ])

    setRecentTransactions([
      { id: 1, customer: 'John Doe', service: 'Haircut', amount: 500, time: '10:30 AM', status: 'completed' },
      { id: 2, customer: 'Jane Smith', service: 'Beard Trim', amount: 300, time: '11:15 AM', status: 'completed' },
      { id: 3, customer: 'Bob Johnson', service: 'Styling', amount: 800, time: '2:00 PM', status: 'pending' },
      { id: 4, customer: 'Alice Brown', service: 'Haircut', amount: 500, time: '3:30 PM', status: 'completed' },
    ])
  }

  const statCards = [
    {
      title: 'Daily Revenue',
      value: `Rs. ${stats.dailyRevenue.toLocaleString()}`,
      change: '+12.5%',
      trend: 'up',
      icon: DollarIcon,
    },
    {
      title: 'Monthly Sales',
      value: `Rs. ${stats.monthlySales.toLocaleString()}`,
      change: '+8.2%',
      trend: 'up',
      icon: ChartIcon,
    },
    {
      title: 'Appointments',
      value: stats.appointments.toString(),
      change: '+3 today',
      trend: 'neutral',
      icon: CalendarIcon,
    },
    {
      title: 'Walk-ins',
      value: stats.walkIns.toString(),
      change: 'Today',
      trend: 'neutral',
      icon: UserIcon,
    },
  ]

  return (
    <div className="enterprise-dashboard">
      <div className="page-header-section">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your email and user overview.</p>
      </div>
      <div className="dashboard-stats">
        {statCards.map((card, index) => {
          const IconComponent = card.icon;
          return (
            <div key={index} className="stat-card-enterprise">
              <div className="stat-card-header">
                <div className="stat-card-icon">
                  <IconComponent size={24} />
                </div>
                <div className="stat-card-title">{card.title}</div>
              </div>
              <div className="stat-card-value">{card.value}</div>
              <div className={`stat-card-change ${card.trend}`}>
                {card.change}
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-charts">
        <div className="chart-card-enterprise">
          <div className="chart-header">
            <h3 className="chart-title">Weekly Revenue</h3>
            <span className="chart-subtitle">Last 7 days</span>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis 
                  dataKey="day" 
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
                    padding: '8px 12px',
                    color: chartColors.tooltipText,
                  }}
                  labelStyle={{ color: chartColors.tooltipText }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke={chartColors.line}
                  strokeWidth={2}
                  dot={{ fill: chartColors.line, r: 4 }}
                  activeDot={{ r: 6, fill: chartColors.line }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card-enterprise">
          <div className="chart-header">
            <h3 className="chart-title">Service Distribution</h3>
            <span className="chart-subtitle">This month</span>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={serviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                >
                  {serviceData.map((entry, index) => (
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
            <div className="chart-legend">
              {serviceData.map((item, index) => (
                <div key={item.name} className="legend-item-enterprise">
                  <div
                    className="legend-color"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="legend-label">{item.name}</span>
                  <span className="legend-value">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-tables">
        <div className="table-card-enterprise">
          <div className="table-header">
            <h3 className="table-title">Recent Transactions</h3>
            <button className="btn-ghost btn-sm">View All</button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Amount</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <div className="table-cell-primary">{transaction.customer}</div>
                  </td>
                  <td>
                    <div className="table-cell-secondary">{transaction.service}</div>
                  </td>
                  <td>
                    <div className="table-cell-primary">Rs. {transaction.amount}</div>
                  </td>
                  <td>
                    <div className="table-cell-secondary">{transaction.time}</div>
                  </td>
                  <td>
                    <span className={`badge badge-${transaction.status === 'completed' ? 'success' : 'warning'}`}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default EnterpriseDashboard

