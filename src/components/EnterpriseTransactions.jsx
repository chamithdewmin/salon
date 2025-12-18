import React, { useState, useEffect } from 'react'
import { SearchIcon, CalendarIcon, UserIcon, PhoneIcon, FilterIcon, XIcon, EditIcon, TrashIcon, CheckIcon, DollarIcon, ChartIcon, MinusIcon } from './icons/Icons'
import { playSoundIfEnabled } from '../services/soundService'
import { useNotification } from '../context/NotificationContext'
import ConfirmationModal from './ConfirmationModal'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'
import '../styles/TransactionsEnterprise.css'
import '../styles/GlobalEnterprise.css'

function EnterpriseTransactions() {
  const { success, error, info } = useNotification()
  const [transactions, setTransactions] = useState([])
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, transactionId: null, transaction: null })
  
  // Filter states
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [staffName, setStaffName] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [transactionType, setTransactionType] = useState('all') // 'all', 'income', 'expense'
  const [searchQuery, setSearchQuery] = useState('')
  const [editingTransactionId, setEditingTransactionId] = useState(null)
  const [editFormData, setEditFormData] = useState(null)

  useEffect(() => {
    loadTransactions()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [transactions, startDate, endDate, staffName, customerName, customerPhone, transactionType, searchQuery])

  const loadTransactions = async () => {
    try {
      setLoading(true)
      const { transactionsAPI } = await import('../services/api')
      const response = await transactionsAPI.getAll(transactionType, startDate, endDate, searchQuery)
      
      console.log('Transactions API Response:', response)
      
      if (response && response.success) {
        const data = response.data || []
        console.log('Transactions Data:', data)
        const transactionsData = Array.isArray(data) ? data.map(t => ({
          id: t.id,
          type: t.type,
          date: t.created_at ? t.created_at.split(' ')[0] : t.date,
          time: t.created_at ? new Date(t.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : t.time || '',
          customerName: t.customer_name || '',
          customerPhone: t.customer_phone || '',
          staffName: t.staff_name || '',
          service: t.service_name || t.description || '',
          amount: parseFloat(t.amount || 0),
          description: t.description || '',
          transactionId: t.transaction_id || `TXN-${t.id}`,
        })) : []
        console.log('Processed Transactions Data:', transactionsData)
        setTransactions(transactionsData)
      } else {
        console.warn('Transactions API returned unsuccessful response:', response)
        setTransactions([])
      }
    } catch (err) {
      console.error('Error loading transactions:', err)
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response
      })
      error('Failed to load transactions: ' + (err.message || 'Unknown error'))
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...transactions]

    // Date range filter
    if (startDate) {
      filtered = filtered.filter(t => t.date >= startDate)
    }
    if (endDate) {
      filtered = filtered.filter(t => t.date <= endDate)
    }

    // Staff name filter
    if (staffName) {
      filtered = filtered.filter(t => 
        t.staffName.toLowerCase().includes(staffName.toLowerCase())
      )
    }

    // Customer name filter
    if (customerName) {
      filtered = filtered.filter(t => 
        t.customerName.toLowerCase().includes(customerName.toLowerCase())
      )
    }

    // Customer phone filter
    if (customerPhone) {
      filtered = filtered.filter(t => 
        t.customerPhone.includes(customerPhone)
      )
    }

    // Transaction type filter
    if (transactionType !== 'all') {
      filtered = filtered.filter(t => t.type === transactionType)
    }

    // General search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(t => 
        t.transactionId.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.customerName.toLowerCase().includes(query) ||
        t.customerPhone.includes(query) ||
        t.staffName.toLowerCase().includes(query) ||
        (t.service && t.service.toLowerCase().includes(query))
      )
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`)
      const dateB = new Date(`${b.date}T${b.time}`)
      return dateB - dateA
    })

    setFilteredTransactions(filtered)
  }

  const clearFilters = () => {
    setStartDate('')
    setEndDate('')
    setStaffName('')
    setCustomerName('')
    setCustomerPhone('')
    setTransactionType('all')
    setSearchQuery('')
    playSoundIfEnabled('click')
  }

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const netAmount = totalIncome - totalExpenses

  const handleEdit = (transaction) => {
    playSoundIfEnabled('click')
    setEditingTransactionId(transaction.id)
    setEditFormData({
      date: transaction.date,
      time: transaction.time,
      customerName: transaction.customerName || '',
      customerPhone: transaction.customerPhone || '',
      staffName: transaction.staffName || '',
      service: transaction.service || '',
      description: transaction.description || '',
      amount: transaction.amount,
      category: transaction.category || 'Needs'
    })
    info(`Editing ${transaction.type === 'income' ? 'income' : 'expense'} transaction ${transaction.transactionId}`)
  }

  const handleDelete = (id) => {
    const transaction = transactions.find(t => t.id === id)
    setDeleteModal({
      isOpen: true,
      transactionId: id,
      transaction: transaction
    })
  }

  const confirmDelete = async () => {
    const { transactionId, transaction } = deleteModal
    try {
      playSoundIfEnabled('delete')
      const { transactionsAPI } = await import('../services/api')
      const response = await transactionsAPI.delete(transactionId)
      
      if (response.success) {
        success(`Transaction ${transaction?.transactionId} deleted successfully`)
        loadTransactions()
      }
    } catch (err) {
      console.error('Error deleting transaction:', err)
      error('Failed to delete transaction')
    } finally {
      setDeleteModal({ isOpen: false, transactionId: null, transaction: null })
    }
  }

  const handleSaveEdit = async (id) => {
    if (!editFormData.amount || editFormData.amount <= 0) {
      error('Please enter a valid amount')
      return
    }

    try {
      playSoundIfEnabled('create')
      const { transactionsAPI } = await import('../services/api')
      const response = await transactionsAPI.update(id, {
        description: editFormData.description,
        amount: Number(editFormData.amount),
        payment_method: editFormData.payment_method,
      })
      
      if (response.success) {
        success(`Transaction updated successfully`)
        loadTransactions()
        setEditingTransactionId(null)
        setEditFormData(null)
      }
    } catch (err) {
      console.error('Error updating transaction:', err)
      error('Failed to update transaction')
    }
  }

  const handleCancelEdit = () => {
    playSoundIfEnabled('click')
    setEditingTransactionId(null)
    setEditFormData(null)
    info('Edit cancelled')
  }

  return (
    <div className="transactions-enterprise">
      <div className="page-header-section">
        <h1 className="page-title">Transactions</h1>
        <p className="page-subtitle">View all income and expense transactions in one place.</p>
      </div>

      {/* Summary Cards */}
      <div className="transactions-stats">
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <DollarIcon size={24} />
            </div>
            <div className="stat-card-title">Total Income</div>
          </div>
          <div className="stat-card-value">Rs. {totalIncome.toLocaleString()}</div>
          <div className="stat-card-change neutral">
            {filteredTransactions.filter(t => t.type === 'income').length} transactions
          </div>
        </div>
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <MinusIcon size={24} />
            </div>
            <div className="stat-card-title">Total Expenses</div>
          </div>
          <div className="stat-card-value">Rs. {totalExpenses.toLocaleString()}</div>
          <div className="stat-card-change neutral">
            {filteredTransactions.filter(t => t.type === 'expense').length} transactions
          </div>
        </div>
        <div className="stat-card-enterprise">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <ChartIcon size={24} />
            </div>
            <div className="stat-card-title">Net Amount</div>
          </div>
          <div className="stat-card-value">Rs. {netAmount.toLocaleString()}</div>
          <div className="stat-card-change neutral">
            Income - Expenses
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Search & Filter</h3>
            <p className="card-subtitle">Filter transactions by multiple criteria</p>
          </div>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={clearFilters}
            disabled={!startDate && !endDate && !staffName && !customerName && !customerPhone && transactionType === 'all' && !searchQuery}
          >
            Clear Filters
          </button>
        </div>
        <div className="card-body">
          {/* General Search */}
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="form-label">
              <SearchIcon size={16} className="label-icon" />
              Quick Search
            </label>
            <input
              type="text"
              className="input"
              placeholder="Search by transaction ID, description, customer, staff, or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="form-grid">
            {/* Date Range */}
            <div className="form-group">
              <label className="form-label">
                <CalendarIcon size={16} className="label-icon" />
                Start Date
              </label>
              <input
                type="date"
                className="input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <CalendarIcon size={16} className="label-icon" />
                End Date
              </label>
              <input
                type="date"
                className="input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
              />
            </div>

            {/* Staff Name */}
            <div className="form-group">
              <label className="form-label">
                <UserIcon size={16} className="label-icon" />
                Staff Name
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter staff name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
              />
            </div>

            {/* Customer Name */}
            <div className="form-group">
              <label className="form-label">
                <UserIcon size={16} className="label-icon" />
                Customer Name
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            {/* Customer Phone */}
            <div className="form-group">
              <label className="form-label">
                <PhoneIcon size={16} className="label-icon" />
                Customer Phone
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter phone number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            {/* Transaction Type */}
            <div className="form-group">
              <label className="form-label">
                <FilterIcon size={16} className="label-icon" />
                Transaction Type
              </label>
              <select
                className="input"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
              >
                <option value="all">All Transactions</option>
                <option value="income">Income Only</option>
                <option value="expense">Expense Only</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Transaction History</h3>
            <span className="card-subtitle">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>
        <div className="card-body">
          {loading ? (
            <div style={{ padding: 'var(--spacing-3xl)', textAlign: 'center' }}>
              <LoadingSpinner size="large" text="Loading transactions..." />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <EmptyState
              icon="📊"
              title="No transactions found"
              message={searchQuery || startDate || endDate || staffName || customerName || customerPhone || transactionType !== 'all'
                ? 'Try adjusting your filters to see more results.'
                : 'No transactions have been recorded yet.'}
              type={searchQuery || startDate || endDate ? 'search' : 'default'}
            />
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Type</th>
                    <th>Transaction ID</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Staff</th>
                    <th>Service/Description</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(transaction => {
                    const isEditing = editingTransactionId === transaction.id
                    
                    return (
                      <tr key={transaction.id} className={isEditing ? 'editing-row' : ''}>
                        {isEditing ? (
                          <>
                            {/* Date & Time */}
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <input
                                  type="date"
                                  className="input input-sm"
                                  value={editFormData.date}
                                  onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                                <input
                                  type="time"
                                  className="input input-sm"
                                  value={editFormData.time}
                                  onChange={(e) => setEditFormData({ ...editFormData, time: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                              </div>
                            </td>
                            {/* Type */}
                            <td>
                              <span className={`badge ${transaction.type === 'income' ? 'badge-success' : 'badge-error'}`}>
                                {transaction.type === 'income' ? 'Income' : 'Expense'}
                              </span>
                            </td>
                            {/* Transaction ID */}
                            <td>
                              <div className="table-cell-primary">{transaction.transactionId}</div>
                            </td>
                            {/* Customer Name */}
                            <td>
                              {transaction.type === 'income' ? (
                                <input
                                  type="text"
                                  className="input input-sm"
                                  value={editFormData.customerName}
                                  onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                              ) : (
                                <div className="table-cell-primary">-</div>
                              )}
                            </td>
                            {/* Phone */}
                            <td>
                              {transaction.type === 'income' ? (
                                <input
                                  type="text"
                                  className="input input-sm"
                                  value={editFormData.customerPhone}
                                  onChange={(e) => setEditFormData({ ...editFormData, customerPhone: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                              ) : (
                                <div className="table-cell-secondary">-</div>
                              )}
                            </td>
                            {/* Staff */}
                            <td>
                              {transaction.type === 'income' ? (
                                <input
                                  type="text"
                                  className="input input-sm"
                                  value={editFormData.staffName}
                                  onChange={(e) => setEditFormData({ ...editFormData, staffName: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                              ) : (
                                <div className="table-cell-secondary">-</div>
                              )}
                            </td>
                            {/* Service/Description */}
                            <td>
                              {transaction.type === 'income' ? (
                                <input
                                  type="text"
                                  className="input input-sm"
                                  value={editFormData.service}
                                  onChange={(e) => setEditFormData({ ...editFormData, service: e.target.value })}
                                  style={{ fontSize: '12px', padding: '6px' }}
                                />
                              ) : (
                                <>
                                  <input
                                    type="text"
                                    className="input input-sm"
                                    value={editFormData.description}
                                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                                    style={{ fontSize: '12px', padding: '6px', marginBottom: '4px' }}
                                  />
                                  <select
                                    className="input input-sm"
                                    value={editFormData.category}
                                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                                    style={{ fontSize: '12px', padding: '6px' }}
                                  >
                                    <option value="Needs">Needs</option>
                                    <option value="Wants">Wants</option>
                                  </select>
                                </>
                              )}
                            </td>
                            {/* Amount */}
                            <td>
                              <input
                                type="number"
                                className="input input-sm"
                                value={editFormData.amount}
                                onChange={(e) => setEditFormData({ ...editFormData, amount: e.target.value })}
                                style={{ fontSize: '12px', padding: '6px', width: '100px' }}
                                min="0"
                                step="0.01"
                              />
                            </td>
                            {/* Actions */}
                            <td>
                              <div className="action-buttons" style={{ display: 'flex', gap: '8px' }}>
                                <button
                                  className="btn-ghost btn-sm"
                                  onClick={() => handleSaveEdit(transaction.id)}
                                  title="Save changes"
                                  style={{ color: 'var(--color-success)' }}
                                >
                                  <CheckIcon size={16} />
                                </button>
                                <button
                                  className="btn-ghost btn-sm"
                                  onClick={handleCancelEdit}
                                  title="Cancel"
                                >
                                  <XIcon size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td>
                              <div className="table-cell-primary">
                                {new Date(transaction.date).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                })}
                              </div>
                              <div className="table-cell-secondary">{transaction.time}</div>
                            </td>
                            <td>
                              <span className={`badge ${transaction.type === 'income' ? 'badge-success' : 'badge-error'}`}>
                                {transaction.type === 'income' ? 'Income' : 'Expense'}
                              </span>
                            </td>
                            <td>
                              <div className="table-cell-primary">{transaction.transactionId}</div>
                            </td>
                            <td>
                              <div className="table-cell-primary">
                                {transaction.customerName || '-'}
                              </div>
                            </td>
                            <td>
                              <div className="table-cell-secondary">
                                {transaction.customerPhone || '-'}
                              </div>
                            </td>
                            <td>
                              <div className="table-cell-secondary">
                                {transaction.staffName || '-'}
                              </div>
                            </td>
                            <td>
                              <div className="table-cell-primary">
                                {transaction.service || transaction.description}
                              </div>
                              {transaction.category && (
                                <div className="table-cell-secondary">
                                  Category: {transaction.category}
                                </div>
                              )}
                            </td>
                            <td>
                              <div className={`table-cell-primary ${transaction.type === 'income' ? 'text-success' : 'text-error'}`}>
                                {transaction.type === 'income' ? '+' : '-'}Rs. {transaction.amount.toLocaleString()}
                              </div>
                            </td>
                            <td>
                              <div className="action-buttons" style={{ display: 'flex', gap: '8px' }}>
                                <button
                                  className="btn-ghost btn-sm"
                                  onClick={() => handleEdit(transaction)}
                                  title="Edit transaction"
                                >
                                  <EditIcon size={16} />
                                </button>
                                <button
                                  className="btn-ghost btn-sm"
                                  onClick={() => handleDelete(transaction.id)}
                                  title="Delete transaction"
                                  style={{ color: 'var(--color-error)' }}
                                >
                                  <TrashIcon size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="table-footer">
                    <td colSpan="7" className="footer-label">Total</td>
                    <td className="footer-label">Net Amount</td>
                    <td className={`footer-value ${netAmount >= 0 ? 'text-success' : 'text-error'}`}>
                      Rs. {netAmount.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

export default EnterpriseTransactions
