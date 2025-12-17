import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import EnterpriseSidebar from '../components/EnterpriseSidebar'
import EnterpriseHeader from '../components/EnterpriseHeader'
import EnterpriseDashboard from '../components/EnterpriseDashboard'
import EnterprisePOS from '../components/EnterprisePOS'
import EnterpriseAppointments from '../components/EnterpriseAppointments'
import EnterpriseServices from '../components/EnterpriseServices'
import EnterpriseStaff from '../components/EnterpriseStaff'
import EnterpriseCustomers from '../components/EnterpriseCustomers'
import EnterpriseExpenses from '../components/EnterpriseExpenses'
import EnterpriseTransactions from '../components/EnterpriseTransactions'
import EnterpriseReports from '../components/EnterpriseReports'
import EnterpriseStaffSalary from '../components/EnterpriseStaffSalary'
import EnterpriseSMS from '../components/EnterpriseSMS'
import Settings from '../components/Settings'
import SalaryCalculator from '../components/SalaryCalculator'
import UserManagement from '../components/UserManagement'
import HelpSupport from '../components/HelpSupport'
import GuidedTour from '../components/GuidedTour'
import '../styles/DesignSystem.css'
import '../styles/Layout.css'
import '../styles/Dashboard.css'
import '../styles/ChartTheme.css'
import '../styles/IconStyles.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeView, setActiveView] = useState('dashboard')

  useEffect(() => {
    const path = location.pathname.split('/').pop() || 'dashboard'
    setActiveView(path)
  }, [location])

  const handleNavigation = (view) => {
    setActiveView(view)
    navigate(`/admin/${view}`)
  }

  const getPageTitle = () => {
    const path = location.pathname.split('/').pop() || 'dashboard'
    const titles = {
      dashboard: 'Dashboard',
      cashier: 'POS Billing',
      appointments: 'Appointments',
      services: 'Services',
      'add-staff': 'Staff Management',
      customers: 'Customers',
      'staff-salary': 'Staff Salary',
      expenses: 'Expenses',
      transactions: 'Transactions',
      sms: 'SMS Sender',
      reports: 'Reports & Analytics',
      settings: 'Settings',
      salary: 'Salary Calculator',
      users: 'User Management',
      help: 'Help & Support',
    }
    return titles[path] || 'Dashboard'
  }

  return (
    <div className="app-layout">
      <EnterpriseSidebar />
      <div className="main-content">
        <EnterpriseHeader pageTitle={getPageTitle()} />
        <div className="content-container">
          <Routes>
            <Route path="dashboard" element={<EnterpriseDashboard />} />
            <Route path="" element={<EnterpriseDashboard />} />
            <Route path="cashier" element={<EnterprisePOS />} />
            <Route path="appointments" element={<EnterpriseAppointments />} />
            <Route path="services" element={<EnterpriseServices />} />
            <Route path="expenses" element={<EnterpriseExpenses />} />
            <Route path="transactions" element={<EnterpriseTransactions />} />
            <Route path="customers" element={<EnterpriseCustomers />} />
            <Route path="staff-salary" element={<EnterpriseStaffSalary />} />
            <Route path="add-staff" element={<EnterpriseStaff />} />
            <Route path="sms" element={<EnterpriseSMS />} />
            <Route path="reports" element={<EnterpriseReports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="salary" element={<SalaryCalculator />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="help" element={<HelpSupport />} />
            <Route path="*" element={<EnterpriseDashboard />} />
          </Routes>
        </div>
      </div>
      <GuidedTour />
    </div>
  )
}

export default AdminDashboard

