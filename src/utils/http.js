// src/http.js
// import axios from 'axios'
// const server = import.meta.env.VITE_API_URL

// const http = axios.create({
//   baseURL: import.meta.env.VITE_API_URL,
//   withCredentials: true,
// })
// let isRefreshing = false
// let refreshSubscribers = []
// Global 401 interceptor

// const subscribeTokenRefresh = (cb) => {
//   refreshSubscribers.push(cb)
// }

// const onRefreshed = () => {
//   refreshSubscribers.forEach((cb) => cb())
//   refreshSubscribers = []
// }

// http.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config

//     if (error.response?.status === 401) {
//       // Avoid infinite loop
//       if (!originalRequest._retry) {
//         originalRequest._retry = true

//         if (isRefreshing) {
//           return new Promise((resolve) => {
//             subscribeTokenRefresh(() => {
//               resolve(http(originalRequest))
//             })
//           })
//         }

//         isRefreshing = true

//         try {
//           await http.post('/auth/refresh-token')
//           isRefreshing = false
//           onRefreshed()
//           return http(originalRequest)
//         } catch (refreshError) {
//           isRefreshing = false
//           // This block executes when refresh fails
//           localStorage.clear()
//           window.location.replace('/admin/login')
//           return Promise.reject(refreshError)
//         }
//       } else {
//         // We already retried, and still got 401 → force logout
//         localStorage.clear()
//         window.location.replace('/admin/login')
//         return Promise.reject(error)
//       }
//     }

//     return Promise.reject(error)
//   },
// )

// http.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     if (error.response?.status === 401) {
//       alert('Your session has expired. Please log in again.')
//       localStorage.clear()
//       window.location.replace('/admin/login')
//     }
//     return Promise.reject(error)
//   },
// )

// export default http

import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

// Track retries on each request
http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config

    // If 401, force login without alert
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.replace('/login')
      return Promise.reject(error)
    }

    // Retry up to 3 times
    if (!config._retryCount) {
      config._retryCount = 0
    }

    if (config._retryCount < 3) {
      config._retryCount += 1
      return http(config) // Retry the original request
    }

    // After 3 failed attempts, reject
    return Promise.reject(error)
  },
)

export default http
