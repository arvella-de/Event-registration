import logo from '../assets/logo.png'
import './Nav.css'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function Nav() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="navBar">
      <Link to="/" className="navBrand">
        <img src={logo} alt="School logo" className="logo" />
        <span className="brandText">School Events</span>
      </Link>

      <ul className="topMenu">
        <li><Link to="/" className="links">Home</Link></li>

        {isAuthenticated && (
          <li><Link to="/dashboard" className="links">Dashboard</Link></li>
        )}

        <li><Link to="/services" className="links">Events</Link></li>
        <li><Link to="/contact" className="links">Contact</Link></li>

        {isAuthenticated ? (
          <>
            <li className="navUser">Hi, {user?.name || user?.username}</li>
            <li>
              <button type="button" className="navLogout" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li><Link to="/signup" className="links">Sign Up</Link></li>
            <li><Link to="/login" className="links">Login</Link></li>
          </>
        )}
      </ul>
    </nav>
  )
}