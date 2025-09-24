import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getCourses = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/courses/client`, { params: queryKey, withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data.data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getCourse = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/courses/client/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data.data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getCourseVideos = (courseId, queryKey = {}) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/courses/client/videos/${courseId}`, {
        params: queryKey,
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res

        resolve(data.data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const getCourseVideo = (courseId, id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/courses/client/videos/${courseId}/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data.data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}
export { getCourses, getCourse, getCourseVideos, getCourseVideo }
