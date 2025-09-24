import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getRealtedMedia = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/media/client/`, { params: queryKey, withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const searchMedias = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/search/`, { params: queryKey, withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getMedia = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/media/client/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}
export { getRealtedMedia, getMedia, searchMedias }
