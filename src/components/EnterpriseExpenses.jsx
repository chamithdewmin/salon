import React, { useState, useEffect } from 'react'
import { DollarIcon, HomeIcon, ShoppingBagIcon, XIcon, TrashIcon, PlusIcon, SearchIcon, EditIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import '../styles/ExpensesEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseExpenses() {
  const { success, error, info } = useNotification()
  const [expenses, setExpenses] = useState([])
  const [filteredExpenses, setFilteredExpenses] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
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

  const loadExpenses = () => {
    const expensesData = [
      { id: 1, date: '2024-07-15', description: 'Rent', category: 'Needs', amount: 50000 },
      { id: 2, date: '2024-07-14', description: 'Utilities', category: 'Needs', amount: 15000 },
      { id: 3, date: '2024-07-13', description: 'Supplies', category: 'Wants', amount: 8000 },
    ]
    setExpenses(expensesData)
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

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.description || !formData.amount || formData.amount <= 0) {
      error('Please enter a valid description and amount')
      return
    }
    
    if (editingId) {
      playSoundIfEnabled('create')
      setExpenses(expenses.map(e => e.id === editingId ? { ...e, ...formData, amount: Number(formData.amount) } : e))
      success(`Expense "${formData.description}" updated successfully`)
    } else {
    playSoundIfEnabled('create')
    setExpenses([...expenses, { id: Date.now(), ...formData, amount: Number(formData.amount) }])
    success(`Expense "${formData.description}" added successfully`)
    }
    
    setFormData({ date: new Date().toISOString().split('T')[0], description: '', category: 'Needs', amount: '' })
    setShowForm(false)
    setEditingId(null)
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
    if (window.confirm(`Are you sure you want to delete expense "${expense?.description}"?`)) {
      playSoundIfEnabled('delete')
      setExpenses(expenses.filter(e => e.id !== id))
      success(`Expense "${expense?.description}" deleted successfully`)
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
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="Needs">Needs</option>
                  <option value="Wants">Wants</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Amount (Rs.)</label>
                <input
                  type="number"
                  className="input"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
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
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                    {searchQuery ? 'No expenses found matching your search.' : 'No expenses found.'}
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
    </div>
  )
}

export default EnterpriseExpenses

