import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'
import './Signup.css'

const USERNAME_REGEX = /^[A-Za-z0-9_.-]{3,30}$/

function Signup() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function validate() {
    const next = {}
    if (!name.trim()) next.name = 'Name is required.'
    if (!username.trim()) {
      next.username = 'Username is required.'
    } else if (!USERNAME_REGEX.test(username.trim())) {
      next.username =
        'Use 3-30 letters, numbers, dots, underscores or hyphens.'
    }
    if (!password) {
      next.password = 'Password is required.'
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    return next
  }

  async function handleSignup(e) {
    e.preventDefault()
    setMessage('')

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      const data = await api.post('/signup', {
        name: name.trim(),
        username: username.trim(),
        password,
      })

      // Send the new user to login and show the success message there.
      navigate('/login', {
        replace: true,
        state: { message: data.message, username: username.trim() },
      })
    } catch (error) {
      setErrors(error.data?.errors || {})
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Create your account</h2>
        <p className="signup-subtitle">
          Sign up to register for school events.
        </p>

        <form onSubmit={handleSignup} noValidate>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}

          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Choose a username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={Boolean(errors.username)}
          />
          {errors.username && (
            <span className="field-error">{errors.username}</span>
          )}

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}

          {message && (
            <p className="form-message error" role="alert">
              {message}
            </p>
          )}

          <button type="submit" className="signup-btn" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Signup
