import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const likeMedia = (id) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/like/like/${id}`, {}, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}
const dislikeMedia = (id) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/like/dislike/${id}`, {}, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

export { likeMedia, dislikeMedia }
