import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const getFirstShort = () => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/shorts/`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getShort = (id, queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/shorts/${id}`, { params: queryKey, withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}
export { getFirstShort, getShort }
