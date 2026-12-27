
import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Garden from './pages/Garden'
import Habits from './pages/Habits'
import Statistics from './pages/Statistics'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import Navbar from './components/Navbar'
import useHabits from './hooks/useHabits'
import Profile from './pages/Profile'
import Login from './pages/Login'
import { useAuth } from './context/AuthContext'
import Register from './pages/Register'

function App() {
  const { settings } = useHabits()
  const { isLoggedIn } = useAuth()

  useEffect(() => {
    if (!isLoggedIn) return

    console.log('User is authenticated')
  }, [isLoggedIn])

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path='/login' element={<Login />} />
        <Route path='/register'element={<Register/>} />
        <Route path='*' element={<Navigate to='/login' replace />} />
      </Routes>
    )
  }

  return (
    <div className={`flex min-h-screen flex-col md:flex-row ${
      settings.theme === 'dark'
        ? 'dark-theme bg-[#0B1220] text-[#F1F5F9]'
        : 'light-theme bg-[#F1F5F9] text-[#334155]'
    }`}>
      <Sidebar />

      <main className='min-w-0 flex-1 p-4 sm:p-8 md:p-10'>
        <Navbar />

        <Routes>
          <Route path='/' element={<Dashboard />} />
          <Route path='/garden' element={<Garden />} />
          <Route path='/habits' element={<Habits />} />
          <Route path='/statistics' element={<Statistics />} />
          <Route path='/achievements' element={<Achievements />} />
          <Route path='/settings' element={<Settings />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/login' element={<Navigate to='/' replace />} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
