import http from '@/utils/http'
import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getDepartments = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/department/client`, {
        params: queryKey,
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res
        // console.log('geldim', data.data)
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const getJobs = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/jobs/client`, {
        params: queryKey,
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res
        // console.log('geldim', data.data)
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const getUser = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/auth/time/${id}`, {
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res
        // console.log('geldim', data.data)
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

export { getJobs, getDepartments, getUser }
