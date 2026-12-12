import './App.css'
import { Routes, Route } from 'react-router'
import Nav from './components/Nav'
import Banner from './components/Banner'
import EventsPage from './components/EventsPage'
import Signup from './components/Signup'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Contact from './components/Contact'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <>
      <Nav />

      <Routes>
        <Route path="/" element={<Banner />} />
        <Route path="/services" element={<EventsPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  )
}

export default App