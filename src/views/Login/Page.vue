<template>
  <div
    class="min-h-screen flex items-center justify-center dark:bg-nft-dark px-4 transition-colors duration-300"
  >
    <div
      class="w-full max-w-3xl bg-white dark:bg-nft-black-3 p-8 rounded-2xl shadow-lg border border-gray-300 border-nft-gray-2 dark:border-nft-black-2"
    >
      <h2 class="text-2xl font-bold text-center text-nft-black-1 dark:text-nft-gray-1 mb-6">
        Ulgama girmek
      </h2>

      <a-form :model="form" :rules="rules" layout="vertical" @finish="handleSubmit">
        <!-- Username -->
        <a-form-item name="username" label="Ulanyjy ady">
          <a-input
            v-model:value="form.username"
            placeholder="Ulanyjy adyňyzy giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
          >
            <template #prefix>
              <UserOutlined class="text-nft-gray-2 dark:text-nft-gray-1" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Password -->
        <a-form-item name="password" label="Açar sözi">
          <a-input-password
            v-model:value="form.password"
            placeholder="Açar sözüňizi giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
          >
            <template #prefix>
              <KeyOutlined class="text-nft-gray-2 dark:text-nft-gray-1" />
            </template>
          </a-input-password>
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
            <span v-if="!isLoading">Içeri gir</span>
            <LoadingOutlined v-else class="animate-spin text-nft-gray-1" />
          </a-button>
        </a-form-item>

        <!-- Signup Link -->
        <div class="mt-3 w-full flex justify-end">
          <router-link
            :to="{ name: 'signup' }"
            class="block text-sm font-medium text-nft-black-1 dark:text-nft-gray-1 hover:text-file-active dark:hover:text-file-active"
          >
            Täze hasap aç
          </router-link>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, KeyOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useDark } from '@vueuse/core'
import { useLogin } from '@/functions/services/useAuth'
import useAuthStore from '@/stores/auth'

const isDark = useDark()
const router = useRouter()
const { setUser } = useAuthStore()
const { mutate, isLoading } = useLogin()

const form = ref({
  username: '',
  password: '',
})

const rules = {
  username: [
    { required: true, message: 'Ulanyjy ady giriziň', trigger: 'blur' },
    { min: 3, message: 'Ulanyjy ady 3 harpdan az bolmaly däl', trigger: 'blur' },
    { max: 20, message: 'Ulanyjy ady 20 harpdan köp bolmaly däl', trigger: 'blur' },
  ],
  password: [
    { required: true, message: 'Açar sözi giriziň', trigger: 'blur' },
    { min: 6, message: 'Açar sözi 6 harpdan az bolmaly däl', trigger: 'blur' },
  ],
}

const handleSubmit = async () => {
  mutate(form.value, {
    onSuccess: (data) => {
      setUser(data.data)
      message.success('Successfully logged in')
      router.push('/')
    },
    onError: (error) => {
      message.error(error.message || 'Login failed')
    },
  })
}
</script>
