import { currentUser } from '@/functions/api/authApi'
import { defineStore } from 'pinia'
import { ref } from 'vue'

const useAuthStore = defineStore('auth', () => {
  const user = ref(null)

  const isLoggedIn = ref(false)
  const isLoading = ref(false)

  const setUser = (userData) => {
    console.log('setUserde', userData)
    user.value = userData
    isLoggedIn.value = true
    isLoading.value = false
  }

  const clearUser = () => {
    user.value = null
    isLoggedIn.value = false
    isLoading.value = false
  }

  const fetchCurrentUser = async () => {
    isLoading.value = true
    await currentUser()
      .then((res) => {
        const { data } = res
        // console.log(data)
        setUser(data)
      })
      .catch(() => {
        clearUser()
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  return {
    user,
    isLoggedIn,
    isLoading,
    setUser,
    clearUser,
    fetchCurrentUser,
  }
})
export default useAuthStore
