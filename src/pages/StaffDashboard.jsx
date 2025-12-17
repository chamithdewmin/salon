import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import EnterpriseSidebar from '../components/EnterpriseSidebar'
import EnterpriseHeader from '../components/EnterpriseHeader'
import EnterprisePOS from '../components/EnterprisePOS'
import EnterpriseAppointments from '../components/EnterpriseAppointments'
import EnterpriseServices from '../components/EnterpriseServices'
import SalaryCalculator from '../components/SalaryCalculator'
import GuidedTour from '../components/GuidedTour'
import '../styles/DesignSystem.css'
import '../styles/Layout.css'
import '../styles/Dashboard.css'
import '../styles/ChartTheme.css'
import '../styles/IconStyles.css'

function StaffDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeView, setActiveView] = useState('cashier')

  useEffect(() => {
    const path = location.pathname.split('/').pop() || 'cashier'
    setActiveView(path)
  }, [location])

  const handleNavigation = (view) => {
    setActiveView(view)
    navigate(`/staff/${view}`)
  }

  const getPageTitle = () => {
    const path = location.pathname.split('/').pop() || 'pos'
    const titles = {
      pos: 'POS Billing',
      cashier: 'POS Billing',
      appointments: 'Appointments',
      services: 'Services',
      salary: 'My Salary',
    }
    return titles[path] || 'POS Billing'
  }

  return (
    <div className="app-layout">
      <EnterpriseSidebar />
      <div className="main-content">
        <EnterpriseHeader pageTitle={getPageTitle()} />
        <div className="content-container">
          <Routes>
            <Route path="cashier" element={<EnterprisePOS />} />
            <Route path="pos" element={<EnterprisePOS />} />
            <Route path="appointments" element={<EnterpriseAppointments />} />
            <Route path="services" element={<EnterpriseServices />} />
            <Route path="salary" element={<SalaryCalculator />} />
            <Route path="*" element={<EnterprisePOS />} />
          </Routes>
        </div>
      </div>
      <GuidedTour />
    </div>
  )
}

export default StaffDashboard

