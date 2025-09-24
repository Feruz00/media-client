import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getCNews = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/cnews/`, { params: queryKey, withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getCNew = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/cnews/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}
export { getCNews, getCNew }
