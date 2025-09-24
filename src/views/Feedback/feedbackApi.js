import http from '../../utils/http'
const server = import.meta.env.VITE_API_URL

const createFeedback = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/feedback`, data, {
        withCredentials: true,
      })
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
export { createFeedback }
