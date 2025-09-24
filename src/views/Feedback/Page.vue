<template>
  <div class="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors">
    <div class="max-w-2xl mx-auto bg-gray-100 dark:bg-gray-800 p-6 rounded-xl shadow-md">
      <h2 class="text-2xl font-bold text-center text-gray-900 dark:text-white mb-6">
        Teswir Bildirişi
      </h2>

      <form @submit.prevent="handleSubmit" class="space-y-5">
        <!-- Phone Number -->
        <div>
          <label for="phone" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Telefon belgisi
          </label>
          <input
            id="phone"
            v-model="form.phone"
            type="tel"
            placeholder="+993 XX XX-XX-XX"
            class="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
          />
          <p v-if="hasSubmitted && errors.phone" class="text-sm text-red-500 mt-1">
            {{ errors.phone }}
          </p>
        </div>

        <!-- Full Name -->
        <div>
          <label for="fullname" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Doly ady
          </label>
          <input
            id="fullname"
            v-model="form.fullname"
            type="text"
            placeholder="Adyňyz we familiýaňyz"
            class="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
          />
          <p v-if="hasSubmitted && errors.fullname" class="text-sm text-red-500 mt-1">
            {{ errors.fullname }}
          </p>
        </div>

        <!-- Message -->
        <div>
          <label for="message" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Habar
          </label>
          <textarea
            id="message"
            v-model="form.message"
            rows="4"
            placeholder="Teswiriňizi bu ýere ýazyň..."
            class="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
          ></textarea>
          <p v-if="hasSubmitted && errors.message" class="text-sm text-red-500 mt-1">
            {{ errors.message }}
          </p>
        </div>

        <!-- Submit Button -->
        <div>
          <button
            type="submit"
            :disabled="isPending"
            class="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              v-if="isPending"
              class="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              ></path>
            </svg>
            <span>{{ isPending ? 'Ugratylýar...' : 'Ugrat' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup>
import { reactive, ref } from 'vue'
import { useCreateFeedback } from './useFeedback'

const form = reactive({
  phone: '',
  fullname: '',
  message: '',
})

const errors = reactive({
  phone: '',
  fullname: '',
  message: '',
})

const hasSubmitted = ref(false)

const validate = () => {
  errors.phone = !form.phone
    ? 'Telefon belgisi hökmany'
    : !/^\+993\s?\d{2}\s?\d{2}-?\d{2}-?\d{2}$/.test(form.phone)
      ? 'Telefon belgisi nädogry formatda'
      : ''

  errors.fullname = !form.fullname ? 'Doly ady hökmany' : ''

  errors.message = !form.message || form.message.length < 5 ? 'Habar gaty gysga' : ''
}

const isFormValid = () => {
  return !errors.phone && !errors.fullname && !errors.message
}

const { mutate, isPending } = useCreateFeedback()

const resetForm = () => {
  form.phone = ''
  form.fullname = ''
  form.message = ''
  hasSubmitted.value = false
}

const handleSubmit = () => {
  hasSubmitted.value = true
  validate()
  if (!isFormValid()) return

  mutate(
    {
      fullName: form.fullname,
      phone: form.phone,
      text: form.message,
    },
    {
      onSuccess: () => {
        resetForm()
      },
    },
  )
}
</script>
