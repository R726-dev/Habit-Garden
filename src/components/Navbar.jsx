
import React, { useState, useEffect, useRef } from 'react'
import { Search, Bell, UserCircle, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import useHabits from '../hooks/useHabits'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function Navbar() {
  const [search, setSearch] = useState('')
  const [showMobileSearch, setShowMobileSearch] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])

  const { logout, token } = useAuth()

  const navigate = useNavigate()
  const { settings } = useHabits()

  const notificationRef = useRef(null)

  const handleSearch = (e) => {
    e.preventDefault()

    if (search.trim()) {
      navigate(`/habits?search=${encodeURIComponent(search.trim())}`)
      setShowMobileSearch(false)
    }
  }

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!token) {
      setNotifications([])
      return
    }

    try {
      const response = await api.get('/notifications')
      setNotifications(response.data)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [token])

  // Close notifications when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  // Mark one notification as read
  const handleMarkAsRead = async (id) => {
    try {
      const response = await api.patch(`/notifications/${id}/read`)

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? response.data : item
        )
      )
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all')

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true
        }))
      )
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    }
  }

  return (
    <header className='relative flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm sm:p-4'>

      {/* Left Section */}
      <div className='min-w-0'>
        <h2 className='text-base font-bold text-green-950 sm:text-lg'>
          Habit Garden
        </h2>

        <p className='truncate text-xs text-gray-500'>
          Welcome back, {settings.displayName}
        </p>
      </div>

      {/* Right Section */}
      <div className='flex shrink-0 items-center gap-2 sm:gap-3'>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearch}
          className='hidden items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 sm:flex'
        >
          <Search size={18} className='text-gray-400' />

          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search...'
            className='w-32 bg-transparent text-sm outline-none'
          />
        </form>

        {/* Mobile Search Button */}
        <button
          type='button'
          onClick={() => setShowMobileSearch((previous) => !previous)}
          className='rounded-lg p-2 text-gray-600 transition hover:bg-green-50 hover:text-green-700 sm:hidden'
        >
          <Search size={21} />
        </button>

        {/* Notification */}
        <div className='relative' ref={notificationRef}>
          <button
            type='button'
            onClick={() => {
              const nextState = !showNotifications

              setShowNotifications(nextState)
              setShowProfile(false)

              if (nextState) {
                fetchNotifications()
              }
            }}
            className='relative rounded-lg p-2 text-gray-600 transition hover:bg-green-50 hover:text-green-700'
            aria-label='Notifications'
            aria-expanded={showNotifications}
          >
            <Bell size={21} />

            {notifications.filter((item) => !item.isRead).length > 0 && (
              <span className='absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white ring-2 ring-white'>
                {notifications.filter((item) => !item.isRead).length}
              </span>
            )}
          </button>

          {showNotifications ? (
            <div className='absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl'>

              {/* Header */}
              <div className='flex items-center justify-between border-b border-gray-100 px-4 py-3'>
                <h3 className='font-semibold text-gray-800'>
                  Notifications
                </h3>

                <div className='flex items-center'>
                  <button
                    type='button'
                    onClick={handleMarkAllAsRead}
                    disabled={notifications.every((item) => item.isRead)}
                    className='mr-3 text-xs font-medium text-green-700 hover:text-green-900 disabled:cursor-not-allowed disabled:text-gray-400'
                  >
                    Mark all as read
                  </button>

                  <button
                    type='button'
                    onClick={() => setShowNotifications(false)}
                    className='text-xs font-medium text-green-700 hover:text-green-900'
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* Notification Content */}
              <div className='max-h-72 overflow-y-auto p-3'>
                {notifications.length === 0 ? (
                  <div className='py-8 text-center'>
                    <Bell size={30} className='mx-auto mb-2 text-gray-300' />

                    <p className='text-sm font-medium text-gray-600'>
                      No notifications yet
                    </p>

                    <p className='mt-1 text-xs text-gray-400'>
                      Your habit updates will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      onClick={() => {
                        if (!notification.isRead) {
                          handleMarkAsRead(notification._id)
                        }
                      }}
                      className={`mb-2 cursor-pointer rounded-lg p-3 transition ${
                        notification.isRead
                          ? 'bg-gray-50'
                          : 'bg-green-50 hover:bg-green-100'
                      }`}
                    >
                      <p className='text-sm font-semibold text-green-900'>
                        {notification.title}
                      </p>

                      <p className='mt-1 text-xs leading-5 text-gray-600'>
                        {notification.message}
                      </p>

                      <p className='mt-2 text-xs text-gray-400'>
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Profile Dropdown */}
        <div className='relative'>

          <button
            type='button'
            onClick={() => {
              setShowProfile((previous) => !previous)
              setShowNotifications(false)
            }}
            className='flex items-center gap-2 rounded-lg p-2 text-gray-600 transition hover:bg-green-50 hover:text-green-700'
          >
            <UserCircle size={23} />

            <span className='hidden max-w-28 truncate text-sm font-medium sm:inline'>
              {settings.displayName}
            </span>
          </button>

          {showProfile && (
            <div className='absolute right-0 top-full z-50 mt-2 w-52 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-100 bg-white p-2 shadow-lg'>

              {/* Profile */}
              <button
                type='button'
                onClick={() => {
                  navigate('/profile')
                  setShowProfile(false)
                }}
                className='w-full rounded-lg px-3 py-3 text-left text-sm text-gray-700 transition hover:bg-green-50'
              >
                Profile
              </button>

              {/* Settings */}
              <button
                type='button'
                onClick={() => {
                  navigate('/settings')
                  setShowProfile(false)
                }}
                className='w-full rounded-lg px-3 py-3 text-left text-sm text-gray-700 transition hover:bg-green-50'
              >
                Settings
              </button>

              <div className='my-1 border-t border-gray-100'></div>

              {/* Logout */}
              <button
                type='button'
                onClick={() => {
                  logout()
                  navigate('/login')
                  setShowProfile(false)
                }}
                className='flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50'
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <form
          onSubmit={handleSearch}
          className='flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 sm:hidden'
        >
          <Search size={18} className='text-gray-400' />

          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search habits...'
            className='min-w-0 flex-1 bg-transparent text-sm outline-none'
          />
        </form>
      )}

    </header>
  )
}

export default Navbar
