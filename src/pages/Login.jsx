
import React, { useState } from 'react'
import { Sprout } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async () => {
    try {
      setError('')
      setIsLoading(true)

      await login(email, password)

      navigate('/')
    } catch (error) {
      setError(
        error.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-green-50 p-4'>
      <div className='w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8'>

        <div className='mb-6 flex flex-col items-center'>
          <Sprout size={45} className='text-green-600' />

          <h1 className='mt-3 text-2xl font-bold text-green-950'>
            Habit Garden
          </h1>

          <p className='mt-2 text-sm text-gray-500'>
            Welcome back, Gardener!
          </p>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault()
          handleLogin()
        }}>
          <label className='mb-2 block text-sm font-medium text-gray-700'>
            Email
          </label>

          <input
            type='email'
            placeholder='Enter your email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className='mb-4 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500'
          />

          <label className='mb-2 block text-sm font-medium text-gray-700'>
            Password
          </label>

          <input
            type='password'
            placeholder='Enter your password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className='mb-6 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500'
          />

          {error && (
            <p className='mb-4 text-sm text-red-600'>
              {error}
            </p>
          )}

          <button
            type='submit'
            disabled={isLoading}
            className='w-full rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800'
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className='mt-5 text-center text-sm text-gray-500'>
          Don't have an account?{' '}
          <Link
            to='/register'
            className='font-semibold text-green-700 hover:text-green-800'
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Login
