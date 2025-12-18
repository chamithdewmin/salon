import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { DollarIcon, ChartIcon, CalendarIcon, UserIcon } from './icons/Icons'
import LoadingSpinner from './LoadingSpinner'
import '../styles/DashboardEnterprise.css'
import '../styles/GlobalEnterprise.css'
import '../styles/ChartTheme.css'

function EnterpriseDashboard() {
  const { theme } = useTheme()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    dailyRevenue: 0,
    monthlySales: 0,
    appointments: 0,
    walkIns: 0,
  })

  const [revenueData, setRevenueData] = useState([])
  const [serviceData, setServiceData] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])

  // Theme-aware colors - using green theme
  const isDark = theme === 'dark'
  const COLORS = ['#008000', '#00a000', '#00b300', '#22c55e'] // Green theme shades
  
  const chartColors = {
    grid: isDark ? '#262626' : '#e5e5e5',
    axis: isDark ? '#a3a3a3' : '#737373',
    line: isDark ? '#1a6b3a' : '#171717',
    tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
    tooltipBorder: isDark ? '#262626' : '#e5e5e5',
    tooltipText: isDark ? '#f5f5f5' : '#171717',
  }

  useEffect(() => {
    setLoading(true)
    loadDashboardData()
    setTimeout(() => setLoading(false), 800) // Simulate loading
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
      { name: 'Week 1', revenue: 342 },
      { name: 'Week 2', revenue: 876 },
      { name: 'Week 3', revenue: 512 },
      { name: 'Week 4', revenue: 629 },
      { name: 'Week 5', revenue: 458 },
      { name: 'Week 6', revenue: 781 },
      { name: 'Week 7', revenue: 394 },
      { name: 'Week 8', revenue: 925 },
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
      title: 'Walk-Ins',
      value: stats.walkIns.toString(),
      change: 'Today',
      trend: 'neutral',
      icon: UserIcon,
    },
  ]

  if (loading) {
    return (
      <div className="enterprise-dashboard">
        <div className="page-header-section">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's your overview.</p>
        </div>
        <div style={{ padding: 'var(--spacing-3xl)', textAlign: 'center' }}>
          <LoadingSpinner size="large" text="Loading dashboard data..." />
        </div>
      </div>
    )
  }

  return (
    <div className="enterprise-dashboard">
      <div className="page-header-section">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your overview.</p>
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
                {card.trend === 'up' && <span>↑</span>}
                {card.trend === 'down' && <span>↓</span>}
                {card.change}
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-charts">
        <div className="chart-card-enterprise">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Weekly Revenue</h3>
              <p className="chart-subtitle">Visualize your weekly revenue data</p>
              <div className="chart-value-with-badge">
                <span className="chart-main-value">
                  {revenueData.reduce((sum, item) => sum + item.revenue, 0).toLocaleString()}
                </span>
                <span className="chart-badge-success">
                  <span className="chart-badge-icon">↑</span>
                  <span>36%</span>
                </span>
              </div>
            </div>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid 
                  vertical={false} 
                  stroke={chartColors.grid} 
                  strokeDasharray="3 3" 
                />
                <YAxis 
                  tick={{ fill: chartColors.axis, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: chartColors.axis, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: chartColors.tooltipBg, opacity: 0.1 }}
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    border: `1px solid ${chartColors.tooltipBorder}`,
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: chartColors.tooltipText,
                  }}
                  labelStyle={{ color: chartColors.tooltipText }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#008000"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card-enterprise">
          <div className="chart-header">
            <h3 className="chart-title">Service Distribution</h3>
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

    </div>
  )
}

export default EnterpriseDashboard

