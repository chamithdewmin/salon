// API Service Layer
// Note: This is a placeholder for actual backend API calls
// In production, replace these with actual API endpoints

const API_BASE_URL = 'http://localhost:8080/api' // Adjust to your backend URL

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('API Call Error:', error)
    throw error
  }
}

// Services API
export const servicesAPI = {
  getAll: () => apiCall('/services'),
  add: (service) => apiCall('/services', {
    method: 'POST',
    body: JSON.stringify(service),
  }),
  delete: (id) => apiCall(`/services/${id}`, { method: 'DELETE' }),
}

// Staff API
export const staffAPI = {
  getAll: () => apiCall('/staff'),
  add: (staff) => apiCall('/staff', {
    method: 'POST',
    body: JSON.stringify(staff),
  }),
  update: (id, staff) => apiCall(`/staff/${id}`, {
    method: 'PUT',
    body: JSON.stringify(staff),
  }),
  delete: (id) => apiCall(`/staff/${id}`, { method: 'DELETE' }),
}

// Customers API
export const customersAPI = {
  getAll: () => apiCall('/customers'),
  add: (customer) => apiCall('/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  }),
  update: (id, customer) => apiCall(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  }),
}

// Appointments API
export const appointmentsAPI = {
  getAll: () => apiCall('/appointments'),
  add: (appointment) => apiCall('/appointments', {
    method: 'POST',
    body: JSON.stringify(appointment),
  }),
  update: (id, appointment) => apiCall(`/appointments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(appointment),
  }),
  delete: (id) => apiCall(`/appointments/${id}`, { method: 'DELETE' }),
}

// Sales/Payments API
export const salesAPI = {
  add: (sale) => apiCall('/sales', {
    method: 'POST',
    body: JSON.stringify(sale),
  }),
  getAll: () => apiCall('/sales'),
}

// Expenses API
export const expensesAPI = {
  getAll: () => apiCall('/expenses'),
  add: (expense) => apiCall('/expenses', {
    method: 'POST',
    body: JSON.stringify(expense),
  }),
}

// Income API
export const incomeAPI = {
  getAll: () => apiCall('/income'),
}

// Reports API
export const reportsAPI = {
  getSalesReport: (startDate, endDate) => 
    apiCall(`/reports/sales?startDate=${startDate}&endDate=${endDate}`),
  getIncomeReport: (startDate, endDate) => 
    apiCall(`/reports/income?startDate=${startDate}&endDate=${endDate}`),
  getExpenseReport: (startDate, endDate) => 
    apiCall(`/reports/expenses?startDate=${startDate}&endDate=${endDate}`),
}

// SMS API
export const smsAPI = {
  send: (phone, message) => apiCall('/sms/send', {
    method: 'POST',
    body: JSON.stringify({ phone, message }),
  }),
}

// Mock data for development (remove when backend is ready)
export const mockData = {
  services: [
    { id: 1, name: 'Haircut', price: 500 },
    { id: 2, name: 'Beard Trim', price: 300 },
    { id: 3, name: 'Hair Wash', price: 200 },
  ],
  staff: [
    { id: 1, name: 'John Doe', phone: '0771234567', nic: '123456789V', address: 'Colombo' },
  ],
  customers: [],
  appointments: [],
}

