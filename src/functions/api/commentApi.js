import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createComment = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/comments/`, data, { withCredentials: true })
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

const getMediaComments = (id, queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/comments/media/${id}`, { params: queryKey, withCredentials: true })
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

const getCommentReplies = (id, queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/comments/reply/${id}`, { params: queryKey, withCredentials: true })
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

const deleteComment = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/comments/${id}`, { withCredentials: true })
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

export { getMediaComments, getCommentReplies, createComment, deleteComment }
