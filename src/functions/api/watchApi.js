import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const updateWatch = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/stream/progress`, data, { withCredentials: true })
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

export { updateWatch }
