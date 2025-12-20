import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../context/NotificationContext'
import { DollarIcon, ChartIcon, CalendarIcon, UserIcon } from './icons/Icons'
import LoadingSpinner from './LoadingSpinner'
import '../styles/DashboardEnterprise.css'
import '../styles/GlobalEnterprise.css'
import '../styles/ChartTheme.css'

function EnterpriseDashboard() {
  const { theme } = useTheme()
  const { error } = useNotification()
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
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const { dashboardAPI, transactionsAPI } = await import('../services/api')
      const [dashboardRes, transactionsRes] = await Promise.all([
        dashboardAPI.getStats(),
        transactionsAPI.getAll('income', null, null, '')
      ])
      
      console.log('Dashboard API Response:', dashboardRes)
      console.log('Transactions API Response:', transactionsRes)
      
      if (dashboardRes && dashboardRes.success) {
        const data = dashboardRes.data || {}
        console.log('Dashboard Data:', data)
        setStats({
          dailyRevenue: data.monthlyRevenue || 0,
          monthlySales: data.monthlyRevenue || 0,
          appointments: data.todayAppointments || 0,
          walkIns: 0, // Can be calculated from transactions
        })

        // Format weekly revenue data
        if (data.weeklyRevenue && Array.isArray(data.weeklyRevenue)) {
          setRevenueData(data.weeklyRevenue.map((item, index) => ({
            name: `Week ${index + 1}`,
            revenue: parseFloat(item.revenue || 0),
          })))
        } else {
          setRevenueData([])
        }

        // Format service distribution data
        if (data.serviceDistribution && Array.isArray(data.serviceDistribution)) {
          setServiceData(data.serviceDistribution.map(item => ({
            name: item.name,
            value: item.count || 0,
            count: item.count || 0,
          })))
        } else {
          setServiceData([])
        }
      } else {
        console.warn('Dashboard API returned unsuccessful response:', dashboardRes)
        setStats({ dailyRevenue: 0, monthlySales: 0, appointments: 0, walkIns: 0 })
        setRevenueData([])
        setServiceData([])
      }

      // Load recent transactions
      if (transactionsRes && transactionsRes.success) {
        const data = transactionsRes.data || []
        console.log('Transactions Data:', data)
        const recent = Array.isArray(data) ? data.slice(0, 5).map(t => ({
          id: t.id,
          customer: t.customer_name || 'Walk-in',
          service: t.service_name || t.description || 'Service',
          amount: parseFloat(t.amount || 0),
          time: t.created_at ? new Date(t.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '',
          status: 'completed',
        })) : []
        console.log('Processed Recent Transactions:', recent)
        setRecentTransactions(recent)
      } else {
        console.warn('Transactions API returned unsuccessful response:', transactionsRes)
        setRecentTransactions([])
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load dashboard data: ' + (err.message || 'Unknown error'))
      // Set empty data on error
      setStats({ dailyRevenue: 0, monthlySales: 0, appointments: 0, walkIns: 0 })
      setRevenueData([])
      setServiceData([])
      setRecentTransactions([])
    } finally {
      setLoading(false)
    }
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

