// API Service Layer - Connected to PHP Backend
const API_BASE_URL = 'https://magical.logozodev.com/backend'

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for session
      ...options,
    })
    
    // Always get text first to check content type
    const text = await response.text()
    const contentType = response.headers.get('content-type') || ''
    let data
    
    // Check if response is JSON
    if (contentType.includes('application/json') || text.trim().startsWith('{') || text.trim().startsWith('[')) {
      try {
        data = JSON.parse(text)
      } catch (jsonError) {
        // Response claims to be JSON but isn't valid JSON
        console.error('Invalid JSON response:', {
          status: response.status,
          url: `${API_BASE_URL}${endpoint}`,
          contentType: contentType,
          responseText: text.substring(0, 1000),
          jsonError: jsonError.message
        })
        throw new Error(`Invalid JSON response: ${jsonError.message}`)
      }
    } else {
      // Non-JSON response - log and extract error
      console.error('Non-JSON response:', {
        status: response.status,
        statusText: response.statusText,
        contentType: contentType,
        url: `${API_BASE_URL}${endpoint}`,
        responseLength: text.length,
        responseText: text.substring(0, 1000) // First 1000 chars
      })
      
      // Try to extract error message from HTML if it's a PHP error
      let errorMessage = `Server returned non-JSON response (${response.status})`
      
      // Check for common PHP errors
      if (text.includes('Fatal error') || text.includes('Parse error')) {
        const errorMatch = text.match(/(Fatal error|Parse error)[^<]*/i)
        if (errorMatch) {
          errorMessage = `PHP Fatal Error: ${errorMatch[0].substring(0, 200)}`
        }
      } else if (text.includes('Warning') || text.includes('Notice')) {
        const errorMatch = text.match(/(Warning|Notice)[^<]*/i)
        if (errorMatch) {
          errorMessage = `PHP Warning: ${errorMatch[0].substring(0, 200)}`
        }
      } else if (text.includes('headers already sent')) {
        errorMessage = `PHP Error: Headers already sent. Check for whitespace/BOM before <?php`
      } else if (text.trim().length === 0) {
        errorMessage = `Server returned empty response (${response.status})`
      } else if (text.includes('<html') || text.includes('<!DOCTYPE')) {
        errorMessage = `Server returned HTML instead of JSON. Check server logs.`
      } else {
        errorMessage = `Server returned non-JSON response. First 200 chars: ${text.substring(0, 200)}`
      }
      
      throw new Error(errorMessage)
    }
    
    if (!response.ok) {
      // Handle authentication errors
      if (response.status === 401) {
        // Clear auth and redirect to login
        localStorage.removeItem('auth')
        window.location.href = '/login'
        throw new Error('Session expired. Please login again.')
      }
      throw new Error(data?.message || `API Error: ${response.statusText}`)
    }
    
    return data
  } catch (error) {
    // Re-throw if it's already our formatted error
    if (error.message && (error.message.includes('Server returned') || error.message.includes('Invalid JSON'))) {
      throw error
    }
    
    // Network or other errors
    console.error('API Call Error:', {
      endpoint,
      error: error.message,
      stack: error.stack
    })
    throw new Error(error.message || 'Network error occurred')
  }
}

// Services API
export const servicesAPI = {
  getAll: (search = '', category = '') => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (category) params.append('category', category)
    const queryString = params.toString()
    const url = queryString ? `/services_standalone.php?${queryString}` : '/services_standalone.php'
    return apiCall(url)
  },
  add: (service) => apiCall('/services_standalone.php', {
    method: 'POST',
    body: JSON.stringify(service),
  }),
  update: (id, service) => apiCall(`/services_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(service),
  }),
  delete: (id) => apiCall(`/services_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Staff API
export const staffAPI = {
  getAll: (search = '') => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    const queryString = params.toString()
    const url = queryString ? `/staff_standalone.php?${queryString}` : '/staff_standalone.php'
    return apiCall(url)
  },
  add: (staff) => apiCall('/staff_standalone.php', {
    method: 'POST',
    body: JSON.stringify(staff),
  }),
  update: (id, staff) => apiCall(`/staff_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(staff),
  }),
  delete: (id) => apiCall(`/staff_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Customers API
export const customersAPI = {
  getAll: (search = '') => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    const queryString = params.toString()
    const url = queryString ? `/customers_standalone.php?${queryString}` : '/customers_standalone.php'
    return apiCall(url)
  },
  getById: (id) => apiCall(`/customers_standalone.php?id=${id}`),
  add: (customer) => apiCall('/customers_standalone.php', {
    method: 'POST',
    body: JSON.stringify(customer),
  }),
  update: (id, customer) => apiCall(`/customers_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  }),
  delete: (id) => apiCall(`/customers_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Appointments API
export const appointmentsAPI = {
  getAll: (date = null, filter = 'all', status = null) => {
    const params = new URLSearchParams()
    if (date) params.append('date', date)
    if (filter) params.append('filter', filter)
    if (status) params.append('status', status)
    const queryString = params.toString()
    const url = queryString ? `/appointments_standalone.php?${queryString}` : '/appointments_standalone.php'
    return apiCall(url)
  },
  add: (appointment) => apiCall('/appointments_standalone.php', {
    method: 'POST',
    body: JSON.stringify(appointment),
  }),
  update: (id, appointment) => apiCall(`/appointments_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(appointment),
  }),
  delete: (id) => apiCall(`/appointments_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Expenses API
export const expensesAPI = {
  getAll: (search = '', category = '') => {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (category) params.append('category', category)
    const queryString = params.toString()
    const url = queryString ? `/expenses_standalone.php?${queryString}` : '/expenses_standalone.php'
    return apiCall(url)
  },
  add: (expense) => apiCall('/expenses_standalone.php', {
    method: 'POST',
    body: JSON.stringify(expense),
  }),
  update: (id, expense) => apiCall(`/expenses_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(expense),
  }),
  delete: (id) => apiCall(`/expenses_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Transactions API
export const transactionsAPI = {
  getAll: (type = '', startDate = null, endDate = null, search = '') => {
    const params = new URLSearchParams()
    if (type) params.append('type', type)
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)
    if (search) params.append('search', search)
    const queryString = params.toString()
    const url = queryString ? `/transactions_standalone.php?${queryString}` : '/transactions_standalone.php'
    return apiCall(url)
  },
  add: (transaction) => apiCall('/transactions_standalone.php', {
    method: 'POST',
    body: JSON.stringify(transaction),
  }),
  update: (id, transaction) => apiCall(`/transactions_standalone.php?id=${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction),
  }),
  delete: (id) => apiCall(`/transactions_standalone.php?id=${id}`, { method: 'DELETE' }),
}

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiCall('/dashboard_standalone.php'),
}

// Settings API
export const settingsAPI = {
  getAll: () => apiCall('/settings_standalone.php'),
  get: (key) => apiCall(`/settings_standalone.php?key=${key}`),
  update: (settings) => apiCall('/settings_standalone.php', {
    method: 'POST',
    body: JSON.stringify(settings),
  }),
}

// Auth API
export const authAPI = {
  login: (username, password) => apiCall('/auth_standalone.php?action=login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  logout: () => apiCall('/auth_standalone.php?action=logout', {
    method: 'POST',
  }),
  verify: () => apiCall('/auth_standalone.php?action=verify'),
}

