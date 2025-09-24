<template>
  <div
    class="min-h-screen flex items-center justify-center dark:bg-nft-dark p-6 transition-colors duration-300"
  >
    <div
      class="w-full max-w-5xl bg-white dark:bg-nft-black-3 p-8 rounded-2xl shadow-lg border border-gray-300 border-nft-gray-2 dark:border-nft-black-2"
    >
      <h2 class="text-2xl font-bold text-center text-nft-black-1 dark:text-nft-gray-1 mb-6">
        Sazlamalar
      </h2>

      <a-form :model="form" :rules="rules" layout="vertical" @finish="onSubmit">
        <!-- Old Password -->
        <a-form-item name="oldPassword" label="Köne parol">
          <a-input-password
            v-model:value="form.oldPassword"
            placeholder="Köne parolyňyzy giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
          >
            <template #prefix>
              <KeyOutlined class="text-nft-gray-2 dark:text-nft-gray-1" />
            </template>
          </a-input-password>
        </a-form-item>

        <!-- New Password -->
        <a-form-item name="newPassword" label="Täze parol">
          <a-input-password
            v-model:value="form.newPassword"
            placeholder="Täze parolyňyzy giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
          >
            <template #prefix>
              <KeyOutlined class="text-nft-gray-2 dark:text-nft-gray-1" />
            </template>
          </a-input-password>
        </a-form-item>

        <!-- Description (for teachers only) -->
        <a-form-item
          v-if="user.jobType === 'teacher'"
          name="description"
          label="Gysgaça özüňiz barada maglumat"
        >
          <a-textarea
            v-model:value="form.description"
            placeholder="Özüňiz barada maglumat giriziň"
            class="w-full bg-transparent text-nft-black-1 dark:text-nft-gray-1"
            :rows="4"
          />
        </a-form-item>

        <!-- Submit -->
        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            :disabled="isPending"
            :loading="isPending"
            class="w-full py-2 px-4 bg-file-active hover:bg-regal-blue text-nft-gray-1 font-semibold rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!isPending">Ýatda sakla</span>
            <LoadingOutlined v-else class="animate-spin text-nft-gray-1" />
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { KeyOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useDark } from '@vueuse/core'
import useAuthStore from '@/stores/auth'
import { useUpdate } from '@/functions/services/useAuth'

const isDark = useDark()
const router = useRouter()
const { user } = useAuthStore()
const { isPending, mutate } = useUpdate()

const form = ref({
  oldPassword: '',
  newPassword: '',
  description: user.jobType === 'teacher' ? user.description || '' : '',
})

const rules = {
  oldPassword: [{ required: true, message: 'Köne parol giriziň', trigger: 'blur' }],
  newPassword: [
    { required: true, message: 'Täze parol giriziň', trigger: 'blur' },
    { min: 6, message: 'Täze parol 6 harpdan az bolmaly däl', trigger: 'blur' },
  ],
  description: [{ max: 500, message: 'Maglumat 500 harpdan köp bolmaly däl', trigger: 'blur' }],
}

const onSubmit = () => {
  const payload = {
    oldpassword: form.value.oldPassword,
    newpassword: form.value.newPassword,
  }
  if (user.jobType === 'teacher' && form.value.description.length > 0) {
    payload.description = form.value.description
  }
  mutate(payload, {
    onSuccess: () => {
      message.success('Settings updated successfully')
      router.push({ name: 'category' })
    },
    onError: (error) => {
      message.error(error.message || 'Failed to update settings')
    },
  })
}
</script>
