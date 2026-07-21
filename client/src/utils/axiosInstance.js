import axios from 'axios'

const backendUrl = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000").replace(/\/$/, "")

// Create axios instance
const axiosInstance = axios.create({
  baseURL: backendUrl,
  timeout: 10000,
})

// Add request interceptor to include token
export const setupAxiosInterceptors = (getToken) => {
  axiosInstance.interceptors.request.use(
    async (config) => {
      try {
        const token = await getToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      } catch (error) {
        console.error('Error getting token:', error)
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // Add response interceptor to handle 401 errors
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.warn('Unauthorized - User needs to login')
        // Optional: redirect to login page
        // window.location.href = '/sign-in'
      }
      return Promise.reject(error)
    }
  )
}

export default axiosInstance
