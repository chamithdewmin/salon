import React, { useState, useEffect } from 'react'
import { DollarIcon, HomeIcon, ShoppingBagIcon, XIcon, TrashIcon, PlusIcon, SearchIcon, EditIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import LoadingSpinner from './LoadingSpinner'
import EmptyState from './EmptyState'
import ConfirmationModal from './ConfirmationModal'
import '../styles/ExpensesEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseExpenses() {
  const { success, error, info } = useNotification()
  const [expenses, setExpenses] = useState([])
  const [filteredExpenses, setFilteredExpenses] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, expenseId: null, expense: null })
  const [editingId, setEditingId] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: 'Needs',
    amount: '',
  })

  useEffect(() => {
    loadExpenses()
  }, [])

  useEffect(() => {
    filterExpenses()
  }, [expenses, searchQuery])

  const loadExpenses = async () => {
    try {
      setLoading(true)
      const { expensesAPI } = await import('../services/api')
      const response = await expensesAPI.getAll(searchQuery)
      
      console.log('Expenses API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Expenses Data:', data)
        const expensesData = Array.isArray(data) ? data.map(e => ({
          id: e.id,
          date: e.date,
          description: e.description,
          category: e.category,
          amount: parseFloat(e.amount),
        })) : []
        console.log('Processed Expenses Data:', expensesData)
        setExpenses(expensesData)
      } else {
        console.warn('Expenses API returned unsuccessful response:', response)
        setExpenses([])
      }
    } catch (err) {
      console.error('Error loading expenses:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load expenses: ' + (err.message || 'Unknown error'))
      setExpenses([])
    } finally {
      setLoading(false)
    }
  }

  const filterExpenses = () => {
    if (!searchQuery.trim()) {
      setFilteredExpenses(expenses)
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const filtered = expenses.filter(expense =>
      expense.description.toLowerCase().includes(query) ||
      expense.category.toLowerCase().includes(query) ||
      expense.date.includes(query) ||
      expense.amount.toString().includes(query)
    )
    setFilteredExpenses(filtered)
  }

  // Form validation
  const validateForm = () => {
    const errors = {}
    if (!formData.description.trim()) {
      errors.description = 'Description is required'
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      errors.amount = 'Please enter a valid amount (greater than 0)'
    }
    if (!formData.date) {
      errors.date = 'Date is required'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      error('Please fill in all required fields correctly')
      return
    }

    try {
      const { expensesAPI } = await import('../services/api')
      
      if (editingId) {
        const response = await expensesAPI.update(editingId, {
          date: formData.date,
          description: formData.description,
          category: formData.category,
          amount: Number(formData.amount),
        })
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Expense "${formData.description}" updated successfully`)
          loadExpenses()
        }
      } else {
        const response = await expensesAPI.add({
          date: formData.date,
          description: formData.description,
          category: formData.category,
          amount: Number(formData.amount),
        })
        if (response.success) {
          playSoundIfEnabled('create')
          success(`Expense "${formData.description}" added successfully`)
          loadExpenses()
        }
      }
      setFormData({ date: new Date().toISOString().split('T')[0], description: '', category: 'Needs', amount: '' })
      setShowForm(false)
      setEditingId(null)
    } catch (err) {
      console.error('Error saving expense:', err)
      error(err.message || 'Failed to save expense. Please check console for details.')
    }
  }

  const handleEdit = (expense) => {
    playSoundIfEnabled('click')
    setFormData({
      date: expense.date,
      description: expense.description,
      category: expense.category,
      amount: expense.amount.toString(),
    })
    setEditingId(expense.id)
    setShowForm(true)
    info(`Editing expense: ${expense.description}`)
  }

  const handleDelete = (id) => {
    const expense = expenses.find(e => e.id === id)
    setDeleteModal({
      isOpen: true,
      expenseId: id,
      expense: expense
    })
  }

  const confirmDelete = async () => {
    const { expenseId, expense } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { expensesAPI } = await import('../services/api')
      const response = await expensesAPI.delete(expenseId)
      
      if (response.success) {
        success(`Expense "${expense?.description}" deleted successfully`)
        loadExpenses()
      }
    } catch (err) {
      console.error('Error deleting expense:', err)
      error('Failed to delete expense')
    } finally {
      setDeleteModal({ isOpen: false, expenseId: null, expense: null })
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
  const needsTotal = expenses.filter(e => e.category === 'Needs').reduce((sum, e) => sum + e.amount, 0)
  const wantsTotal = expenses.filter(e => e.category === 'Wants').reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="expenses-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Expenses</h1>
        <p className="page-subtitle">Track and manage all business expenses and costs.</p>
      </div>
      <div className="page-header-actions">
        <div className="search-container">
          <SearchIcon className="search-icon" size={16} />
          <input
            type="text"
            className="input search-input"
            placeholder="Search by name & date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              title="Clear search"
            >
              <XIcon size={16} />
            </button>
          )}
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            playSoundIfEnabled('click')
            setShowForm(true)
            info('Creating new expense')
          }}
        >
          <PlusIcon size={16} style={{ marginRight: '4px' }} />
          Add Expense
        </button>
      </div>

      <div className="expenses-stats">
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <DollarIcon size={24} />
            </div>
            <div className="stat-card-title">Total Expenses</div>
          </div>
          <div className="stat-card-value">Rs. {totalExpenses.toLocaleString()}</div>
          <div className="stat-card-change neutral">This month</div>
        </div>
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <HomeIcon size={24} />
            </div>
            <div className="stat-card-title">Needs</div>
          </div>
          <div className="stat-card-value">Rs. {needsTotal.toLocaleString()}</div>
          <div className="stat-card-change neutral">Essential expenses</div>
        </div>
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <ShoppingBagIcon size={24} />
            </div>
            <div className="stat-card-title">Wants</div>
          </div>
          <div className="stat-card-value">Rs. {wantsTotal.toLocaleString()}</div>
          <div className="stat-card-change neutral">Optional expenses</div>
        </div>
      </div>

      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">{editingId ? 'Edit Expense' : 'New Expense'}</h3>
            <button 
              className="btn-ghost btn-sm" 
              onClick={() => {
                playSoundIfEnabled('click')
                setShowForm(false)
                setFormData({ date: new Date().toISOString().split('T')[0], description: '', category: 'Needs', amount: '' })
                setEditingId(null)
              }}
            >
              <XIcon size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Date <span className="required-asterisk">*</span>
                </label>
                <input
                  type="date"
                  className="input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Description <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  className={`input ${formErrors.description ? 'input-error' : ''}`}
                  value={formData.description}
                  onChange={(e) => {
                    setFormData({ ...formData, description: e.target.value })
                    if (formErrors.description) {
                      setFormErrors({ ...formErrors, description: '' })
                    }
                  }}
                  placeholder="Enter expense description"
                  aria-invalid={!!formErrors.description}
                  aria-describedby={formErrors.description ? 'description-error' : undefined}
                />
                {formErrors.description && (
                  <span id="description-error" className="form-error">{formErrors.description}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Category <span className="required-asterisk">*</span>
                </label>
                <select
                  className={`input ${formErrors.category ? 'input-error' : ''}`}
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value })
                    if (formErrors.category) {
                      setFormErrors({ ...formErrors, category: '' })
                    }
                  }}
                  aria-invalid={!!formErrors.category}
                  aria-describedby={formErrors.category ? 'category-error' : undefined}
                >
                  <option value="Needs">Needs</option>
                  <option value="Wants">Wants</option>
                </select>
                {formErrors.category && (
                  <span id="category-error" className="form-error">{formErrors.category}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Amount (Rs.) <span className="required-asterisk">*</span>
                </label>
                <input
                  type="number"
                  className={`input ${formErrors.amount ? 'input-error' : ''}`}
                  value={formData.amount}
                  onChange={(e) => {
                    setFormData({ ...formData, amount: e.target.value })
                    if (formErrors.amount) {
                      setFormErrors({ ...formErrors, amount: '' })
                    }
                  }}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  aria-invalid={!!formErrors.amount}
                  aria-describedby={formErrors.amount ? 'amount-error' : undefined}
                />
                {formErrors.amount && (
                  <span id="amount-error" className="form-error">{formErrors.amount}</span>
                )}
              </div>
            </div>
            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => {
                  playSoundIfEnabled('click')
                  setShowForm(false)
                  setFormData({ date: new Date().toISOString().split('T')[0], description: '', category: 'Needs', amount: '' })
                  setEditingId(null)
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add'} Expense
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Expense History</h3>
          <span className="card-subtitle">
            {filteredExpenses.length} {searchQuery ? 'filtered' : 'total'} expenses
          </span>
        </div>
        <div className="card-body">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                    <LoadingSpinner size="large" text="Loading expenses..." />
                  </td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: 0, border: 'none' }}>
                    <EmptyState
                      icon="💰"
                      title={searchQuery ? "No expenses found" : "No expenses yet"}
                      message={searchQuery 
                        ? `No expenses match "${searchQuery}". Try a different search term.`
                        : "Get started by adding your first expense."
                      }
                      actionLabel={searchQuery ? undefined : "Add Expense"}
                      onAction={searchQuery ? undefined : () => {
                        setShowForm(true)
                        setFormData({ date: new Date().toISOString().split('T')[0], description: '', category: 'Needs', amount: '' })
                        setEditingId(null)
                      }}
                      type={searchQuery ? 'search' : 'default'}
                    />
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(expense => (
                <tr key={expense.id}>
                  <td>
                    <div className="table-cell-secondary">{expense.date}</div>
                  </td>
                  <td>
                    <div className="table-cell-primary">{expense.description}</div>
                  </td>
                  <td>
                    <span className={`badge ${expense.category === 'Needs' ? 'badge-success' : 'badge-warning'}`}>
                      {expense.category}
                    </span>
                  </td>
                  <td>
                    <div className="table-cell-primary">Rs. {expense.amount.toLocaleString()}</div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-ghost btn-sm" 
                        onClick={() => handleEdit(expense)}
                        title="Edit expense"
                      >
                        <EditIcon size={16} />
                      </button>
                    <button 
                      className="btn-ghost btn-sm" 
                      onClick={() => handleDelete(expense.id)}
                      title="Delete expense"
                    >
                        <TrashIcon size={16} />
                    </button>
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, expenseId: null, expense: null })}
        onConfirm={confirmDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete the expense "${deleteModal.expense?.description}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default EnterpriseExpenses

