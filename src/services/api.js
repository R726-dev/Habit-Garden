
import axios from 'axios'

const api = axios.create({
  baseURL: 'https://habit-garden-2lih.onrender.com/api'
})

// Automatically attach the logged-in user's token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
