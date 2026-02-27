import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('access_token'))

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me')
      setUser(response.data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const formData = new URLSearchParams()
      formData.append('username', email)
      formData.append('password', password)
      
      const response = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })
      const { access_token, refresh_token } = response.data
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)
      setToken(access_token)
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      await fetchUser()
      return { success: true }
    } catch (error) {
      let errorMessage = 'Login failed'
      
      if (error.response?.data) {
        // Handle validation errors (422)
        if (error.response.data.detail) {
          if (Array.isArray(error.response.data.detail)) {
            // Multiple validation errors
            errorMessage = error.response.data.detail.map(err => err.msg || err).join(', ')
          } else if (typeof error.response.data.detail === 'string') {
            errorMessage = error.response.data.detail
          } else {
            errorMessage = JSON.stringify(error.response.data.detail)
          }
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message
        }
      }
      
      return {
        success: false,
        error: errorMessage
      }
    }
  }

  const signup = async (userData) => {
    try {
      await api.post('/auth/signup', userData)
      return { success: true }
    } catch (error) {
      let errorMessage = 'Signup failed'
      
      if (error.response?.data) {
        // Handle validation errors (422)
        if (error.response.data.detail) {
          if (Array.isArray(error.response.data.detail)) {
            // Multiple validation errors
            errorMessage = error.response.data.detail.map(err => err.msg || err).join(', ')
          } else if (typeof error.response.data.detail === 'string') {
            errorMessage = error.response.data.detail
          } else {
            errorMessage = JSON.stringify(error.response.data.detail)
          }
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message
        }
      }
      
      return {
        success: false,
        error: errorMessage
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    delete api.defaults.headers.common['Authorization']
    setToken(null)
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!token
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
