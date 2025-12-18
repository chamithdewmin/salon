import React, { useState, useEffect, useRef } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../context/NotificationContext'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import salonLogo from '../assets/salon-logo.png'
import { XIcon, SearchIcon } from './icons/Icons'
import '../styles/ReportsEnterprise.css'
import '../styles/GlobalEnterprise.css'
import '../styles/ChartTheme.css'

function EnterpriseReports() {
  const { theme } = useTheme()
  const { showNotification } = useNotification()
  const [reportType, setReportType] = useState('sales')
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  })
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [generatingPDF, setGeneratingPDF] = useState(false)
  const reportRef = useRef(null)
  const incomeExpenseChartRef = useRef(null)
  const monthlyRevenueChartRef = useRef(null)
  const servicePerformanceChartRef = useRef(null)
  const customerAnalyticsChartRef = useRef(null)
  const appointmentTrendsChartRef = useRef(null)

  // Theme-aware colors
  const isDark = theme === 'dark'
  const COLORS = ['#008000', '#00a000', '#00b300', '#22c55e', '#4ade80']
  const chartColors = {
    grid: isDark ? '#262626' : '#e5e5e5',
    axis: isDark ? '#a3a3a3' : '#737373',
    bar1: isDark ? '#008000' : '#171717',
    bar2: isDark ? '#00a000' : '#737373',
    tooltipBg: isDark ? '#1a1a1a' : '#ffffff',
    tooltipBorder: isDark ? '#262626' : '#e5e5e5',
    tooltipText: isDark ? '#f5f5f5' : '#171717',
  }

  // Generate monthly data based on date range
  const generateMonthlyData = (startDate, endDate) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const months = []
    const current = new Date(start.getFullYear(), start.getMonth(), 1)
    
    while (current <= end) {
      const monthName = current.toLocaleString('default', { month: 'short' })
      months.push({
        month: monthName,
        sales: Math.floor(Math.random() * 20000) + 40000,
        revenue: Math.floor(Math.random() * 18000) + 38000,
        income: Math.floor(Math.random() * 20000) + 40000,
        expense: Math.floor(Math.random() * 5000) + 10000,
        appointments: Math.floor(Math.random() * 30) + 20,
        customers: Math.floor(Math.random() * 50) + 30,
        profit: 0,
      })
      months[months.length - 1].profit = months[months.length - 1].income - months[months.length - 1].expense
      current.setMonth(current.getMonth() + 1)
    }
    
    return months.length > 0 ? months : null
  }

  const handleGenerateReport = () => {
    if (!dateRange.start || !dateRange.end) {
      showNotification('Please select both start and end dates', 'warning')
      return
    }

    if (new Date(dateRange.start) > new Date(dateRange.end)) {
      showNotification('Start date must be before end date', 'error')
      return
    }

    setLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      const monthlyData = generateMonthlyData(dateRange.start, dateRange.end)
      
      if (!monthlyData || monthlyData.length === 0) {
        setReportData(null)
        showNotification('No data found for the selected date range', 'info')
      } else {
        setReportData({
          monthlyData,
          serviceData: [
            { name: 'Haircut', value: 45, revenue: 22500 },
            { name: 'Beard Trim', value: 28, revenue: 14000 },
            { name: 'Styling', value: 15, revenue: 12000 },
            { name: 'Hair Wash', value: 12, revenue: 6000 },
          ],
          customerData: [
            { month: 'Jan', new: 45, returning: 120 },
            { month: 'Feb', new: 52, returning: 135 },
            { month: 'Mar', new: 38, returning: 110 },
            { month: 'Apr', new: 55, returning: 145 },
            { month: 'May', new: 60, returning: 160 },
            { month: 'Jun', new: 58, returning: 150 },
          ],
          appointmentTrends: [
            { month: 'Jan', completed: 180, cancelled: 12 },
            { month: 'Feb', completed: 195, cancelled: 8 },
            { month: 'Mar', completed: 175, cancelled: 15 },
            { month: 'Apr', completed: 210, cancelled: 10 },
            { month: 'May', completed: 225, cancelled: 5 },
            { month: 'Jun', completed: 200, cancelled: 8 },
          ],
        })
        showNotification('Report generated successfully', 'success')
      }
      setLoading(false)
    }, 500)
  }

  const handleGenerateReportClick = () => {
    if (!dateRange.start || !dateRange.end) {
      showNotification('Please select both start and end dates', 'warning')
      return
    }

    if (new Date(dateRange.start) > new Date(dateRange.end)) {
      showNotification('Start date must be before end date', 'error')
      return
    }

    setShowReportModal(true)
  }

  const handleConfirmGeneratePDF = async () => {
    setGeneratingPDF(true)
    
    // First generate the report data
    handleGenerateReport()
    
    // Wait a bit for data to be ready
    setTimeout(async () => {
      try {
        await generatePDFReport()
        setShowReportModal(false)
        setGeneratingPDF(false)
        showNotification('PDF report generated successfully', 'success')
      } catch (error) {
        console.error('Error generating PDF:', error)
        setGeneratingPDF(false)
        showNotification('Error generating PDF report', 'error')
      }
    }, 1000)
  }

  const generatePDFReport = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    let yPosition = 20

    // Add logo (convert to black/grayscale)
    try {
      const logoImg = new Image()
      logoImg.crossOrigin = 'anonymous'
      logoImg.src = salonLogo
      await new Promise((resolve) => {
        logoImg.onload = () => {
          try {
            // Create canvas to convert logo to grayscale/black
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            canvas.width = logoImg.width
            canvas.height = logoImg.height
            
            // Draw image
            ctx.drawImage(logoImg, 0, 0)
            
            // Convert to grayscale
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const data = imageData.data
            
            for (let i = 0; i < data.length; i += 4) {
              // Convert to grayscale using luminance formula
              const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
              data[i] = gray     // R
              data[i + 1] = gray // G
              data[i + 2] = gray // B
              // Keep alpha channel as is
            }
            
            ctx.putImageData(imageData, 0, 0)
            
            // Convert canvas to image and add to PDF
            const grayLogo = canvas.toDataURL('image/png')
            pdf.addImage(grayLogo, 'PNG', 20, yPosition, 50, 15)
            resolve()
          } catch (err) {
            console.error('Error adding logo to PDF:', err)
            resolve()
          }
        }
        logoImg.onerror = () => {
          console.error('Error loading logo image')
          resolve()
        }
        // Timeout after 3 seconds
        setTimeout(() => resolve(), 3000)
      })
    } catch (error) {
      console.error('Error loading logo:', error)
    }

    yPosition = 40

    // Title
    pdf.setFontSize(20)
    pdf.setTextColor(0, 128, 0)
    pdf.text('Business Report', pageWidth / 2, yPosition, { align: 'center' })
    yPosition += 10

    // Date Range
    pdf.setFontSize(12)
    pdf.setTextColor(100, 100, 100)
    const startDate = new Date(dateRange.start).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
    const endDate = new Date(dateRange.end).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
    pdf.text(`Period: ${startDate} - ${endDate}`, pageWidth / 2, yPosition, { align: 'center' })
    yPosition += 15

    // Report Summary
    if (reportData) {
      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Executive Summary', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(11)
      pdf.setTextColor(60, 60, 60)

      const totalRevenue = reportData.monthlyData.reduce((sum, item) => sum + item.income, 0)
      const totalExpenses = reportData.monthlyData.reduce((sum, item) => sum + item.expense, 0)
      const totalProfit = totalRevenue - totalExpenses
      const totalAppointments = reportData.appointmentTrends.reduce((sum, item) => sum + item.completed, 0)
      const totalCustomers = reportData.customerData.reduce((sum, item) => sum + item.new + item.returning, 0)

      const summaryData = [
        ['Total Revenue', `Rs. ${totalRevenue.toLocaleString()}`],
        ['Total Expenses', `Rs. ${totalExpenses.toLocaleString()}`],
        ['Net Profit', `Rs. ${totalProfit.toLocaleString()}`],
        ['Total Appointments', totalAppointments.toString()],
        ['Total Customers', totalCustomers.toString()],
        ['Average Monthly Revenue', `Rs. ${Math.round(totalRevenue / reportData.monthlyData.length).toLocaleString()}`],
      ]

      summaryData.forEach(([label, value]) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage()
          yPosition = 20
        }
        pdf.text(label + ':', 25, yPosition)
        pdf.setFont('helvetica', 'bold')
        pdf.text(value, 100, yPosition)
        pdf.setFont('helvetica', 'normal')
        yPosition += 8
      })

      yPosition += 10

      // Service Performance Summary
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = 20
      }

      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Service Performance', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(10)
      pdf.setTextColor(60, 60, 60)

      reportData.serviceData.forEach((service) => {
        if (yPosition > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        pdf.text(`${service.name}:`, 25, yPosition)
        pdf.setFont('helvetica', 'bold')
        pdf.text(`Rs. ${service.revenue.toLocaleString()} (${service.value} services)`, 100, yPosition)
        pdf.setFont('helvetica', 'normal')
        yPosition += 7
      })

      yPosition += 10

      // Monthly Breakdown
      if (yPosition > pageHeight - 60) {
        pdf.addPage()
        yPosition = 20
      }

      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Monthly Breakdown', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(9)
      pdf.setTextColor(60, 60, 60)

      // Table header
      pdf.setFont('helvetica', 'bold')
      pdf.text('Month', 25, yPosition)
      pdf.text('Revenue', 70, yPosition)
      pdf.text('Expenses', 110, yPosition)
      pdf.text('Profit', 150, yPosition)
      pdf.setFont('helvetica', 'normal')
      yPosition += 8

      // Table rows
      reportData.monthlyData.forEach((item) => {
        if (yPosition > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        pdf.text(item.month, 25, yPosition)
        pdf.text(`Rs. ${item.income.toLocaleString()}`, 70, yPosition)
        pdf.text(`Rs. ${item.expense.toLocaleString()}`, 110, yPosition)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 128, 0)
        pdf.text(`Rs. ${item.profit.toLocaleString()}`, 150, yPosition)
        pdf.setTextColor(60, 60, 60)
        pdf.setFont('helvetica', 'normal')
        yPosition += 7
      })

      yPosition += 10

      // Customer Analytics Summary
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = 20
      }

      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Customer Analytics', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(10)
      pdf.setTextColor(60, 60, 60)

      const totalNewCustomers = reportData.customerData.reduce((sum, item) => sum + item.new, 0)
      const totalReturningCustomers = reportData.customerData.reduce((sum, item) => sum + item.returning, 0)

      pdf.text(`Total New Customers: ${totalNewCustomers}`, 25, yPosition)
      yPosition += 7
      pdf.text(`Total Returning Customers: ${totalReturningCustomers}`, 25, yPosition)
      yPosition += 7
      pdf.text(`Customer Retention Rate: ${Math.round((totalReturningCustomers / (totalNewCustomers + totalReturningCustomers)) * 100)}%`, 25, yPosition)
      yPosition += 10

      // Appointment Summary
      if (yPosition > pageHeight - 40) {
        pdf.addPage()
        yPosition = 20
      }

      pdf.setFontSize(16)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Appointment Summary', 20, yPosition)
      yPosition += 10

      pdf.setFontSize(10)
      pdf.setTextColor(60, 60, 60)

      const totalCancelled = reportData.appointmentTrends.reduce((sum, item) => sum + item.cancelled, 0)
      const completionRate = ((totalAppointments / (totalAppointments + totalCancelled)) * 100).toFixed(1)

      pdf.text(`Total Completed: ${totalAppointments}`, 25, yPosition)
      yPosition += 7
      pdf.text(`Total Cancelled: ${totalCancelled}`, 25, yPosition)
      yPosition += 7
      pdf.text(`Completion Rate: ${completionRate}%`, 25, yPosition)
      yPosition += 15

      // Add Charts
      const chartWidth = pageWidth - 40
      const chartHeight = 60

      // Income & Expenses Chart
      if (incomeExpenseChartRef.current) {
        if (yPosition + chartHeight > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        try {
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text('Income & Expenses Trend', 20, yPosition)
          yPosition += 8
          
          const canvas = await html2canvas(incomeExpenseChartRef.current, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
          })
          const imgData = canvas.toDataURL('image/png')
          const imgWidth = chartWidth
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
          yPosition += imgHeight + 10
        } catch (error) {
          console.error('Error capturing Income & Expenses chart:', error)
        }
      }

      // Monthly Revenue Chart
      if (monthlyRevenueChartRef.current) {
        if (yPosition + chartHeight > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        try {
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text('Monthly Revenue Trend', 20, yPosition)
          yPosition += 8
          
          const canvas = await html2canvas(monthlyRevenueChartRef.current, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
          })
          const imgData = canvas.toDataURL('image/png')
          const imgWidth = chartWidth
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
          yPosition += imgHeight + 10
        } catch (error) {
          console.error('Error capturing Monthly Revenue chart:', error)
        }
      }

      // Service Performance Chart
      if (servicePerformanceChartRef.current) {
        if (yPosition + chartHeight > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        try {
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text('Service Performance Distribution', 20, yPosition)
          yPosition += 8
          
          const canvas = await html2canvas(servicePerformanceChartRef.current, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
          })
          const imgData = canvas.toDataURL('image/png')
          const imgWidth = chartWidth
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
          yPosition += imgHeight + 10
        } catch (error) {
          console.error('Error capturing Service Performance chart:', error)
        }
      }

      // Customer Analytics Chart
      if (customerAnalyticsChartRef.current) {
        if (yPosition + chartHeight > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        try {
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text('Customer Analytics', 20, yPosition)
          yPosition += 8
          
          const canvas = await html2canvas(customerAnalyticsChartRef.current, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
          })
          const imgData = canvas.toDataURL('image/png')
          const imgWidth = chartWidth
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
          yPosition += imgHeight + 10
        } catch (error) {
          console.error('Error capturing Customer Analytics chart:', error)
        }
      }

      // Appointment Trends Chart
      if (appointmentTrendsChartRef.current) {
        if (yPosition + chartHeight > pageHeight - 20) {
          pdf.addPage()
          yPosition = 20
        }
        try {
          pdf.setFontSize(14)
          pdf.setTextColor(0, 0, 0)
          pdf.text('Appointment Trends', 20, yPosition)
          yPosition += 8
          
          const canvas = await html2canvas(appointmentTrendsChartRef.current, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
          })
          const imgData = canvas.toDataURL('image/png')
          const imgWidth = chartWidth
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
          yPosition += imgHeight + 10
        } catch (error) {
          console.error('Error capturing Appointment Trends chart:', error)
        }
      }
    }

    // Footer
    const totalPages = pdf.internal.pages.length - 1
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i)
      pdf.setFontSize(8)
      pdf.setTextColor(150, 150, 150)
      pdf.text(
        `Page ${i} of ${totalPages} | Generated on ${new Date().toLocaleDateString()}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      )
    }

    // Save PDF
    const fileName = `Salon_Report_${dateRange.start}_to_${dateRange.end}.pdf`
    pdf.save(fileName)
  }


  const salesData = reportData?.monthlyData || [
    { month: 'Jan', sales: 45000, revenue: 42000 },
    { month: 'Feb', sales: 52000, revenue: 48000 },
    { month: 'Mar', sales: 48000, revenue: 45000 },
    { month: 'Apr', sales: 55000, revenue: 52000 },
    { month: 'May', sales: 60000, revenue: 58000 },
    { month: 'Jun', sales: 58000, revenue: 55000 },
  ]

  const incomeExpenseData = reportData?.monthlyData?.map(item => ({
    month: item.month,
    income: item.income,
    expense: item.expense,
  })) || [
    { month: 'January', income: 45000, expense: 12000 },
    { month: 'February', income: 52000, expense: 15000 },
    { month: 'March', income: 48000, expense: 13000 },
    { month: 'April', income: 55000, expense: 14000 },
    { month: 'May', income: 60000, expense: 16000 },
    { month: 'June', income: 58000, expense: 15000 },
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
          <button 
            className="btn btn-primary btn-search" 
            onClick={handleGenerateReport}
            disabled={loading}
            title="Search and display report"
          >
            <SearchIcon size={16} />
            <span>Search</span>
          </button>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleGenerateReportClick}
          disabled={loading || generatingPDF}
        >
          {generatingPDF ? 'Generating PDF...' : 'Generate Report'}
        </button>
      </div>

      {!reportData && !loading && (
        <div className="empty-state-card">
          <div className="empty-state-icon">📊</div>
          <h3 className="empty-state-title">No Data Available</h3>
          <p className="empty-state-description">
            Select a date range and click "Generate Report" to view analytics
          </p>
        </div>
      )}

      {reportData && reportType === 'sales' && (
        <>
          <div className="reports-charts-grid">
            <div className="card card-compact" ref={incomeExpenseChartRef}>
              <div className="card-header">
                <h3 className="card-title">
                  Income & Expenses
                  <span className="chart-badge-success">
                    <span className="chart-badge-icon">↑</span>
                    <span>5.2%</span>
                  </span>
                </h3>
                <span className="card-subtitle">
                  {new Date(dateRange.start).toLocaleDateString()} - {new Date(dateRange.end).toLocaleDateString()}
                </span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart
                    data={incomeExpenseData}
                    margin={{
                      left: 12,
                      right: 12,
                      top: 12,
                      bottom: 12,
                    }}
                  >
                    <defs>
                      <filter
                        id="line-glow"
                        x="-20%"
                        y="-20%"
                        width="140%"
                        height="140%"
                      >
                        <feGaussianBlur stdDeviation="10" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>
                    <CartesianGrid vertical={false} stroke={chartColors.grid} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tick={{ fill: chartColors.axis, fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: chartColors.axis, fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={false}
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
                      dataKey="income"
                      type="bump"
                      stroke="#008000"
                      dot={false}
                      strokeWidth={2}
                      filter="url(#line-glow)"
                    />
                    <Line
                      dataKey="expense"
                      type="bump"
                      stroke="#ef4444"
                      dot={false}
                      strokeWidth={2}
                      filter="url(#line-glow)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card card-compact" ref={monthlyRevenueChartRef}>
              <div className="card-header">
                <h3 className="card-title">Monthly Revenue</h3>
                <span className="card-subtitle">Sales and revenue trends</span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart
                    data={salesData}
                    margin={{
                      left: 12,
                      right: 12,
                      top: 12,
                      bottom: 12,
                    }}
                  >
                    <CartesianGrid vertical={false} stroke={chartColors.grid} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tick={{ fill: chartColors.axis, fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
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
                      dataKey="sales"
                      type="monotone"
                      stroke="#008000"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      dataKey="revenue"
                      type="monotone"
                      stroke="#00a000"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card card-compact" ref={servicePerformanceChartRef}>
              <div className="card-header">
                <h3 className="card-title">Service Performance</h3>
                <span className="card-subtitle">Revenue by service type</span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={reportData?.serviceData || [
                        { name: 'Haircut', value: 45, revenue: 22500 },
                        { name: 'Beard Trim', value: 28, revenue: 14000 },
                        { name: 'Styling', value: 15, revenue: 12000 },
                        { name: 'Hair Wash', value: 12, revenue: 6000 },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {(reportData?.serviceData || []).map((entry, index) => (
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
                  {(reportData?.serviceData || []).map((item, index) => (
                    <div key={item.name} className="legend-item-enterprise">
                      <div
                        className="legend-color"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      ></div>
                      <span className="legend-label">{item.name}</span>
                      <span className="legend-value">Rs. {item.revenue.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
        </div>
      </div>

          <div className="reports-charts-grid">
            <div className="card" ref={customerAnalyticsChartRef}>
            <div className="card-header">
                <h3 className="card-title">Customer Analytics</h3>
                <span className="card-subtitle">New vs returning customers</span>
            </div>
            <div className="card-body">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={reportData?.customerData || [
                    { month: 'Jan', new: 45, returning: 120 },
                    { month: 'Feb', new: 52, returning: 135 },
                    { month: 'Mar', new: 38, returning: 110 },
                    { month: 'Apr', new: 55, returning: 145 },
                    { month: 'May', new: 60, returning: 160 },
                    { month: 'Jun', new: 58, returning: 150 },
                  ]}>
                    <CartesianGrid vertical={false} stroke={chartColors.grid} />
                  <XAxis 
                    dataKey="month" 
                      tickLine={false}
                      axisLine={false}
                    tick={{ fill: chartColors.axis, fontSize: 12 }} 
                  />
                  <YAxis 
                      tickLine={false}
                      axisLine={false}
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
                    <Legend />
                    <Bar dataKey="new" fill="#008000" radius={[4, 4, 0, 0]} name="New Customers" />
                    <Bar dataKey="returning" fill="#00a000" radius={[4, 4, 0, 0]} name="Returning Customers" />
                </BarChart>
              </ResponsiveContainer>
              </div>
            </div>

            <div className="card" ref={appointmentTrendsChartRef}>
              <div className="card-header">
                <h3 className="card-title">Appointment Trends</h3>
                <span className="card-subtitle">Completed vs cancelled appointments</span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={reportData?.appointmentTrends || [
                    { month: 'Jan', completed: 180, cancelled: 12 },
                    { month: 'Feb', completed: 195, cancelled: 8 },
                    { month: 'Mar', completed: 175, cancelled: 15 },
                    { month: 'Apr', completed: 210, cancelled: 10 },
                    { month: 'May', completed: 225, cancelled: 5 },
                    { month: 'Jun', completed: 200, cancelled: 8 },
                  ]}>
                    <CartesianGrid vertical={false} stroke={chartColors.grid} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: chartColors.axis, fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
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
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke="#008000"
                      strokeWidth={2}
                      name="Completed"
                    />
                    <Line
                      type="monotone"
                      dataKey="cancelled"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Cancelled"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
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

      {/* Report Generation Modal */}
      {showReportModal && (
        <div className="report-modal-overlay" onClick={() => setShowReportModal(false)}>
          <div className="report-modal" onClick={(e) => e.stopPropagation()}>
            <div className="report-modal-header">
              <div>
                <h3 className="report-modal-title">Generate Report</h3>
                <p className="report-modal-subtitle">Confirm date range and generate PDF report</p>
              </div>
              <button
                className="btn-ghost btn-sm"
                onClick={() => setShowReportModal(false)}
              >
                <XIcon size={20} />
              </button>
            </div>
            <div className="report-modal-body">
              <div className="report-date-info">
                <div className="report-date-item">
                  <span className="report-date-label">Start Date:</span>
                  <span className="report-date-value">
                    {new Date(dateRange.start).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="report-date-item">
                  <span className="report-date-label">End Date:</span>
                  <span className="report-date-value">
                    {new Date(dateRange.end).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="report-date-item">
                  <span className="report-date-label">Report Type:</span>
                  <span className="report-date-value">
                    {reportType === 'sales' ? 'Sales Report' : 'Staff Performance'}
                  </span>
                </div>
              </div>
              <div className="report-modal-note">
                <p>The PDF report will include:</p>
                <ul>
                  <li>Executive summary with key metrics</li>
                  <li>Monthly revenue and expense breakdown</li>
                  <li>Service performance analysis</li>
                  <li>Customer analytics</li>
                  <li>Appointment trends</li>
                </ul>
              </div>
            </div>
            <div className="report-modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowReportModal(false)}
                disabled={generatingPDF}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleConfirmGeneratePDF}
                disabled={generatingPDF}
              >
                {generatingPDF ? 'Generating PDF...' : 'Generate & Download PDF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EnterpriseReports

