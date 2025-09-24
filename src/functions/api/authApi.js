import http from '@/utils/http'
import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const login = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/auth/`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res
        // Cookies.set('jwt', data.token)

        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const logout = () => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/auth/logout`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const currentUser = () => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/auth`, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const update = (data) => {
  return new Promise((resolve, reject) => {
    http
      .put(`${server}/api/auth/`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res
        // Cookies.set('jwt', data.token)

        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const signup = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/auth/signup`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const verifyMagicCode = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/auth/verify`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const resendCode = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/auth/resend`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

export { logout, login, currentUser, update, signup, verifyMagicCode, resendCode }
