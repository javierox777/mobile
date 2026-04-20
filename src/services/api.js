import axios from 'axios'

const API_URL = 'http://10.0.1.37:5000/api' 

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      // importar store dinámicamente para evitar circular deps
      const { useAuthStore } = require('../store/authStore')
      useAuthStore.getState().logout()
    }
    return Promise.reject(err)
  }
)

export default api
