import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import { useRouter } from 'vue-router'
import useAuthStore from '@/stores/auth'
import {
  currentUser,
  login,
  logout,
  resendCode,
  signup,
  update,
  verifyMagicCode,
} from '../api/authApi'

const toast = useToast()

const useLogin = () => {
  const queryClient = useQueryClient()
  const { mutate, isLoading, isSuccess, isError } = useMutation({
    mutationFn: (data) => login(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['auth'])
      toast.success('Ulanyjy ulgama ustunlikli girdi')
      return data
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isLoading, isSuccess, isError }
}

const useUpdate = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => update(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['auth'])
      toast.success('Ulanyjynyň maglumatlary üýtgedildi')
      return data
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useLogout = () => {
  const authStore = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { mutate, isLoading, isSuccess, isError } = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      authStore.clearUser()
      router.push({ name: 'login' })
      queryClient.clear()

      toast.success('Ulanyjy üstünlikli çykdy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isLoading, isSuccess, isError }
}

const useCurrentUser = () => {
  const authStore = useAuthStore()

  return useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['auth'],
    queryFn: currentUser,
    retry: false,
    onSuccess: (data) => {
      authStore.setUser(data.data)

      toast.success('Ulanyjy maglumatlary getirildi')
    },
    onError: (err) => {
      authStore.clearUser()
      toast.error(err)
    },
  })
}

export const useSignup = () => {
  return useMutation({
    mutationFn: signup,
    onSuccess: (data) => {
      toast.success('Registration successful, please verify your account')
      return data
    },
    onError: (error) => {
      toast.error(error.message || 'Registration failed')
    },
  })
}

export const useVerifyMagicCode = () => {
  return useMutation({
    mutationFn: verifyMagicCode,
    onSuccess: () => {
      toast.success('Verification successful')
    },
    onError: (error) => {
      toast.error(error.message || 'Verification failed')
    },
  })
}

export const useResendCode = () => {
  return useMutation({
    mutationFn: resendCode,
    onSuccess: () => {
      toast.success('Verification code resent')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to resend code')
    },
  })
}
export { useLogin, useLogout, useCurrentUser, useUpdate }
