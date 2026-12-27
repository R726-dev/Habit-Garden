
import React, { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const isLoggedIn = Boolean(token)

  // Login user
  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password
    })

    const { token: newToken, user: userData } = response.data

    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))

    setToken(newToken)
    setUser(userData)

    return response.data
  }

  // Logout user
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        token,
        user,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
