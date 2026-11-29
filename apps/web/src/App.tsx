
import { useState } from 'react'
import './App.css'
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import { logoutUser } from './services/authService'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!sessionStorage.getItem('access_token')
  )

  function handleLogout() {
    logoutUser()
    setIsLoggedIn(false)
  }

  return isLoggedIn ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <Auth onLogin={() => setIsLoggedIn(true)} />
  )
}

export default App
