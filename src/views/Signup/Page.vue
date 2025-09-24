<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 transition-colors duration-300"
  >
    <div
      class="w-full max-w-3xl bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
    >
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">Hasaba dur</h2>
      </div>

      <a-form
        :model="form"
        :rules="rules"
        layout="horizontal"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 18 }"
        @finish="handleSubmit"
      >
        <!-- User Type -->
        <a-form-item name="userType" label="Ulanyjy görnüşi">
          <a-select
            v-model:value="form.userType"
            placeholder="Ulanyjy görnüşini saýlaň"
            class="w-full"
          >
            <a-select-option value="student">Talyp</a-select-option>
            <a-select-option value="teacher">Mugallym</a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item name="fullName" label="Doly ady">
          <a-input
            v-model:value="form.fullName"
            placeholder="Doly adyňyzy giriziň"
            prefix-icon="UserOutlined"
          >
            <template #prefix>
              <UserOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Username -->
        <a-form-item name="username" label="Ulanyjy ady">
          <a-input
            v-model:value="form.username"
            placeholder="Ulanyjy adyňyzy giriziň"
            prefix-icon="UserOutlined"
          >
            <template #prefix>
              <UserOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Phone Number -->
        <a-form-item name="phoneNumber" label="Telefon nomeri">
          <a-input
            v-model:value="form.phoneNumber"
            placeholder="+99312345678"
            prefix-icon="PhoneOutlined"
          >
            <template #prefix>
              <PhoneOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Job (for students) -->
        <a-form-item v-if="form.userType === 'student'" name="jobId" label="Hünär">
          <a-select
            v-model:value="form.jobId"
            placeholder="Hünär saýlaň"
            :options="jobs?.data?.map((job) => ({ value: job.id, label: job.name })) || []"
            :loading="isLoadingJobs"
            class="w-full"
          />
        </a-form-item>

        <!-- Department (for teachers) -->
        <a-form-item v-if="form.userType === 'teacher'" name="departmentId" label="Kafedra">
          <a-select
            v-model:value="form.departmentId"
            placeholder="Kafedra saýlaň"
            :options="
              departments?.data?.map((dept) => ({ value: dept.id, label: dept.name })) || []
            "
            :loading="isLoadingDepartments"
            class="w-full"
          />
        </a-form-item>

        <!-- Year -->
        <a-form-item v-if="form.userType" name="year" label="Ýyl">
          <a-input
            v-model:value="form.year"
            placeholder="Instituta gelen ýylyňyzy giriziň"
            prefix-icon="CalendarOutlined"
          >
            <template #prefix>
              <CalendarOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
          </a-input>
        </a-form-item>

        <!-- Password -->
        <a-form-item name="password" label="Açar sözi">
          <a-input
            v-model:value="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Açar sözüňizi giriziň"
          >
            <template #prefix>
              <KeyOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
            <template #suffix>
              <div type="text" @click="togglePasswordVisibility">
                <EyeOutlined v-if="showPassword" />
                <EyeInvisibleOutlined v-else />
              </div>
            </template>
          </a-input>
        </a-form-item>

        <!-- Confirm Password -->
        <a-form-item name="repassword" label="Açar sözüni tassykla">
          <a-input
            v-model:value="form.repassword"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Açar sözüňizi ýene giriziň"
          >
            <template #prefix>
              <KeyOutlined class="text-gray-400 dark:text-gray-300" />
            </template>
            <template #suffix>
              <div type="text" @click="togglePasswordVisibility">
                <EyeOutlined v-if="showPassword" />
                <EyeInvisibleOutlined v-else />
              </div>
            </template>
          </a-input>
        </a-form-item>

        <a-form-item :wrapper-col="{ span: 24 }">
          <a-button
            type="primary"
            html-type="submit"
            :disabled="isLoading || isLoadingJobs || isLoadingDepartments"
            :loading="isLoading"
            class="w-full"
          >
            Hasap aç
          </a-button>
        </a-form-item>

        <div class="flex justify-end">
          <router-link
            to="/login"
            class="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Ulgama girmek
          </router-link>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserOutlined,
  KeyOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  PhoneOutlined,
  BookOutlined,
  CalendarOutlined,
} from '@ant-design/icons-vue'
import { useSignup } from '@/functions/services/useAuth'
import { useGetDepartments, useGetJobs } from '@/functions/services/useInstitute'
import { useToast } from 'vue-toastification'

const toast = useToast()
const router = useRouter()

const form = ref({
  userType: 'student',
  fullName: '',
  username: '',
  phoneNumber: '',
  jobId: '',
  departmentId: '',
  year: '',
  password: '',
  repassword: '',
})

const showPassword = ref(false)

const rules = {
  fullName: [
    { required: true, message: 'Adyňyzy giriziň', trigger: 'blur' },
    { min: 3, message: 'Ady iň azyndan 3 harpdan ybarat bolmaly', trigger: 'blur' },
  ],
  username: [
    { required: true, message: 'Ulanyjy adyny giriziň', trigger: 'blur' },
    { min: 4, message: 'Ulanyjy ady iň azyndan 4 harpdan ybarat bolmaly', trigger: 'blur' },
  ],
  password: [
    { required: true, message: 'Açar sözi giriziň', trigger: 'blur' },
    { min: 6, message: 'Açar sözi iň azyndan 6 harpdan ybarat bolmaly', trigger: 'blur' },
  ],
  repassword: [
    { required: true, message: 'Açar sözüni tassyklaň', trigger: 'blur' },
    {
      validator: async (_, value) => {
        if (value !== form.value.password) {
          return Promise.reject('Açar sözleri gabat gelmeli')
        }
        return Promise.resolve()
      },
      trigger: 'blur',
    },
  ],
  userType: [{ required: true, message: 'Ulanyjy görnüşini saýlaň', trigger: 'change' }],
  year: [
    { required: true, message: 'Ýyly giriziň', trigger: 'blur' },
    {
      validator: async (_, value) => {
        if (!/^[0-9]+$/.test(value)) {
          return Promise.reject('Ýyl diňe san bolmaly')
        }
        const year = Number(value)
        if (year < 2000) return Promise.reject('Ýyl 2000 ýa-da ondan ýokary bolmaly')
        if (year > 2025) return Promise.reject('Ýyl 2025 ýa-da ondan pes bolmaly')
        return Promise.resolve()
      },
      trigger: 'blur',
    },
  ],
  jobId: [
    {
      validator: async (_, value) => {
        if (form.value.userType === 'student' && !value) {
          return Promise.reject('Hünär saýlaň')
        }
        return Promise.resolve()
      },
      trigger: 'change',
    },
  ],
  departmentId: [
    {
      validator: async (_, value) => {
        if (form.value.userType === 'teacher' && !value) {
          return Promise.reject('Kafedra saýlaň')
        }
        return Promise.resolve()
      },
      trigger: 'change',
    },
  ],
}

const { mutate, isPending: isLoading } = useSignup()
const {
  isLoading: isLoadingJobs,
  data: jobs,
  isError: isErrorJobs,
  isSuccess: isSuccessJobs,
} = useGetJobs()
const {
  isLoading: isLoadingDepartments,
  data: departments,
  isError: isErrorDepartments,
  isSuccess: isSuccessDepartments,
} = useGetDepartments()

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const handleSubmit = async () => {
  const payload = {
    userType: form.value.userType,
    fullName: form.value.fullName,
    username: form.value.username,
    phoneNumber: form.value.phoneNumber,
    password: form.value.password,
  }
  if (form.value.userType === 'student') {
    payload.jobId = form.value.jobId
    payload.year = form.value.year
  } else if (form.value.userType === 'teacher') {
    payload.departmentId = form.value.departmentId
    payload.year = form.value.year
  }

  mutate(payload, {
    onSuccess: ({ user }) => {
      toast.success('Verification code sent to your phone')
      router.push({ name: 'verify', params: { id: user.id } })
    },
    onError: (error) => {
      console.log(error)
      toast.error(error.message || 'Registration failed')
    },
  })
}
</script>
