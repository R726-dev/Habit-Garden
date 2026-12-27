
import React, { useState } from 'react'
import { Sprout } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()

    try {
      setError('')
      setIsLoading(true)

      await api.post('/auth/register', {
        name,
        email,
        password
      })

      // Log in the newly registered user
      await login(email, password)

      navigate('/')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Registration failed. Please try again.'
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
            Create your account!
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <label className='mb-2 block text-sm font-medium text-gray-700'>
            Name
          </label>

          <input
            type='text'
            placeholder='Enter your name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className='mb-4 w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500'
          />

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
            placeholder='Create a password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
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
            {isLoading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className='mt-5 text-center text-sm text-gray-500'>
          Already have an account?{' '}
          <Link
            to='/login'
            className='font-semibold text-green-700 hover:text-green-800'
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Register

