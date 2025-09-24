import http from '../../utils/http'
const server = import.meta.env.VITE_API_URL

const getCategories = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/category/client`, {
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

const getCategory = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/category/client/${id}`, { withCredentials: true })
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

const getSubCategories = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/subcategory/client`, {
        params: queryKey,
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}
export { getCategories, getCategory, getSubCategories }
