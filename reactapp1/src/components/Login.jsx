import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import './Signup.css'

function Login() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState(location.state?.username || '')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const notice = location.state?.message || ''

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const data = await api.post('/login', { username, password })
      // Save the JWT + user in context/localStorage, then continue to the
      // page the user originally tried to open (or the dashboard).
      login(data.token, data.user)
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Login</h2>
        <p className="signup-subtitle">
          Welcome back. Log in to manage your registrations.
        </p>

        {notice && (
          <p className="form-message success" role="status">
            {notice}
          </p>
        )}

        <form onSubmit={handleLogin} noValidate>
          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          {message && (
            <p className="form-message error" role="alert">
              {message}
            </p>
          )}

          <button type="submit" className="signup-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="signup-footer">
          Don&apos;t have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
