import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Login.css'
import logo from '../../public/images/finzo logo.png'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!username || !password) {
      setError('Please fill in both username and password.')
      return
    }

    const result = login(username, password)
    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/staff')
      }
    } else {
      setError(result.message)
      setUsername('')
      setPassword('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <img src={logo} alt="Finzo Logo" className="logo" />
        <h2 className="slogan">CREATIVE HAIR DESIGN STUDIO</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            className="username-input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyPress={handleKeyPress}
          />

          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              className="password-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>

          <label className="show-password-checkbox">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            <span>Show Password</span>
          </label>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-button">
            🔒 Login
          </button>
        </form>

        <p className="bio">
          SharpStyle is your go-to grooming companion, making it easy to manage
          your haircuts, beard trims, and styling needs with professional care
          and modern flair.
        </p>

        <p className="copyright">© Copyright by LOGOZO</p>
      </div>
    </div>
  )
}

export default Login

