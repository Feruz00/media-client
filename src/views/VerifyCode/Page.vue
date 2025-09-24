<template>
  <div
    class="min-h-screen flex items-center justify-center dark:bg-nft-dark px-4 transition-colors duration-300"
  >
    <div
      class="w-full max-w-3xl bg-white dark:bg-nft-black-3 p-8 rounded-2xl shadow-lg border border-gray-300 dark:border-nft-black-2"
    >
      <h2 class="text-2xl font-bold text-center text-nft-black-1 dark:text-nft-gray-1 mb-6">
        Tassyklama kody
      </h2>
      <div
        v-if="isLoadingUser"
        class="text-center text-sm text-nft-black-1 dark:text-nft-gray-1 mb-4"
      >
        Ýüklenýär...
      </div>
      <div v-else-if="isErrorUser" class="text-center text-sm text-file-reject mb-4">
        Ulanyjy maglumatlaryny almakda ýalňyşlyk: {{ isErrorUser.message }}
      </div>
      <div
        v-else-if="codeExpiresIn > 0"
        class="text-center text-sm text-nft-black-1 dark:text-nft-gray-1 mb-4"
      >
        Galan wagt: {{ formattedExpiresTime }}
      </div>
      <div v-else class="text-center text-sm text-file-reject mb-4">
        Wagt gutardy. Täzeden ugratmak üçin sorag ediň.
      </div>

      <a-form :model="form" :rules="rules" layout="vertical" @finish="handleVerifySubmit">
        <!-- Verification Code -->
        <a-form-item name="magicCode" label="Tassyklama kody">
          <a-input
            v-model:value="form.magicCode"
            placeholder="6 sanly kody giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
          >
            <template #prefix>
              <LockOutlined class="text-nft-gray-2 dark:text-nft-gray-1" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Submit -->
        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            :disabled="isLoading"
            :loading="isLoading"
            class="w-full py-2 px-4 bg-file-active hover:bg-regal-blue text-nft-gray-1 font-semibold rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!isLoading">Tassykla</span>
            <LoadingOutlined v-else class="animate-spin text-nft-gray-1" />
          </a-button>
        </a-form-item>

        <!-- Resend Code and Login Link -->
        <div class="mt-3 w-full flex justify-between">
          <a-button
            type="link"
            @click="handleResendCode"
            :disabled="isResending || resendCooldown > 0"
            class="text-sm font-medium text-file-active hover:text-regal-blue dark:text-file-active dark:hover:text-nft-gray-1 disabled:opacity-50 disabled:cursor-not-allowed p-0"
          >
            <span v-if="!isResending && resendCooldown === 0">Kody täzeden ugrat</span>
            <span v-else-if="resendCooldown > 0">Täzeden ugrat: {{ resendCooldown }} saniýe</span>
            <LoadingOutlined v-else class="animate-spin ml-2" />
          </a-button>
          <router-link
            to="/login"
            class="block text-sm font-medium text-nft-black-1 dark:text-nft-gray-1 hover:text-file-active dark:hover:text-file-active"
          >
            Ulgama girmek
          </router-link>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { LockOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useResendCode, useVerifyMagicCode } from '@/functions/services/useAuth'
import { useDark } from '@vueuse/core'
import { useGetUser } from '@/functions/services/useInstitute'
import { useQueryClient } from '@tanstack/vue-query'

const isDark = useDark()
const router = useRouter()
const route = useRoute()

const id = computed(() => route.params.id)

const form = ref({
  magicCode: '',
  id: route.params.id,
})
const codeExpiresIn = ref(0)
const resendCooldown = ref(0)
let cooldownInterval = null
let expiresInterval = null
const { isLoading: isLoadingUser, data: user, isError: isErrorUser } = useGetUser(id)
const queryClient = useQueryClient()
const { mutate: verifyMutate, isLoading } = useVerifyMagicCode()
const { mutate: resendMutate, isLoading: isResending } = useResendCode()

const rules = {
  magicCode: [
    { required: true, message: 'Tassyklama kody giriziň', trigger: 'blur' },
    { min: 6, message: 'Kod 6 san bolmaly', trigger: 'blur' },
    { max: 6, message: 'Kod 6 san bolmaly', trigger: 'blur' },
    {
      validator: async (_, value) => {
        if (!/^[0-9]{6}$/.test(value)) {
          return Promise.reject('Kod 6 sanly san bolmaly')
        }
        return Promise.resolve()
      },
      trigger: 'blur',
    },
  ],
}
const formattedExpiresTime = computed(() => {
  const minutes = Math.floor(codeExpiresIn.value / 60)
  const seconds = Math.round(codeExpiresIn.value % 60)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

const startCooldown = () => {
  resendCooldown.value = 60
  cooldownInterval = setInterval(() => {
    if (resendCooldown.value > 0) {
      resendCooldown.value--
    } else {
      clearInterval(cooldownInterval)
    }
  }, 1000)
}

const updateExpiresCountdown = () => {
  if (user.value?.data.resetExpires) {
    const expires = new Date(user.value.data.resetExpires).getTime()
    const now = Date.now()
    codeExpiresIn.value = Math.max(0, Math.round((expires - now) / 1000))
  }
}

const startExpiresCountdown = () => {
  updateExpiresCountdown()
  expiresInterval = setInterval(() => {
    updateExpiresCountdown()
    if (codeExpiresIn.value <= 0) {
      clearInterval(expiresInterval)
    }
  }, 1000)
}

const startResendCooldown = () => {
  resendCooldown.value = 60
  cooldownInterval = setInterval(() => {
    if (resendCooldown.value > 0) {
      resendCooldown.value--
    } else {
      clearInterval(cooldownInterval)
    }
  }, 1000)
}
const handleVerifySubmit = async () => {
  verifyMutate(
    { magicCode: form.value.magicCode, id: form.value.id },
    {
      onSuccess: () => {
        message.success('Account verified successfully')
        router.push('/login')
      },
      onError: (error) => {
        message.error(error.message || 'Verification failed')
      },
    },
  )
}

const handleResendCode = () => {
  resendMutate(
    { id: form.value.id },
    {
      onSuccess: () => {
        message.success('New verification code sent')
        queryClient.invalidateQueries(['user', id.value])
        startResendCooldown()
        startExpiresCountdown()
      },
      onError: (error) => {
        message.error(error.message || 'Failed to resend code')
      },
    },
  )
}
watch(user, () => {
  console.log('watch: user updated:', user.value)
  startExpiresCountdown()
})
onMounted(() => {
  if (!form.value.id) {
    message.error('ID is required')
    router.push('/signup')
  } else {
    startExpiresCountdown()
  }
})

onUnmounted(() => {
  if (expiresInterval) {
    clearInterval(expiresInterval)
  }
  if (cooldownInterval) {
    clearInterval(cooldownInterval)
  }
})
</script>
