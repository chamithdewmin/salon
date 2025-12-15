import React, { useState, useEffect } from 'react'
import { expensesAPI } from '../services/api'
import '../styles/Expenses.css'

function Expenses() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Needs')
  const [amount, setAmount] = useState('')
  const [expenses, setExpenses] = useState([])

  useEffect(() => {
    loadExpenses()
  }, [])

  const loadExpenses = async () => {
    try {
      // Mock data - replace with actual API call
      // const data = await expensesAPI.getAll()
      // setExpenses(data)
      setExpenses([])
    } catch (error) {
      alert('Error loading expenses: ' + error.message)
    }
  }

  const handleAdd = async () => {
    if (!date || !description || !amount) {
      alert('Fill in all fields.')
      return
    }

    try {
      const amountValue = parseFloat(amount)
      if (isNaN(amountValue) || amountValue <= 0) {
        alert('Enter a valid amount.')
        return
      }

      // await expensesAPI.add({ date, description: description.trim(), category, amount: amountValue })
      alert('Expense added.')
      clearForm()
      loadExpenses()
    } catch (error) {
      alert('Error adding expense: ' + error.message)
    }
  }

  const clearForm = () => {
    setDate(new Date().toISOString().split('T')[0])
    setDescription('')
    setCategory('Needs')
    setAmount('')
  }

  const handleRefresh = () => {
    clearForm()
    loadExpenses()
  }

  return (
    <div className="expenses-container">
      <h2 className="page-title">Add Expenses</h2>

      <div className="expenses-content">
        <div className="expenses-form">
          <h3>Add New Expense</h3>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter expense description"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Needs">Needs</option>
              <option value="Wants">Wants</option>
            </select>
          </div>

          <div className="form-group">
            <label>Amount (Rs.)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              step="0.01"
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" onClick={handleAdd}>
              Add Expense
            </button>
            <button className="btn-secondary" onClick={handleRefresh}>
              Refresh
            </button>
          </div>
        </div>

        <div className="expenses-list">
          <h3>Recent Expenses</h3>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount (Rs.)</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: '#999' }}>
                    No expenses recorded
                  </td>
                </tr>
              ) : (
                expenses.map((expense, index) => (
                  <tr key={index}>
                    <td>{expense.date}</td>
                    <td>{expense.description}</td>
                    <td>{expense.category}</td>
                    <td>{expense.amount.toFixed(2)}</td>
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

export default Expenses

