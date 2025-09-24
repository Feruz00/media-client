<template>
  <div
    class="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-6"
  >
    <h1 class="text-4xl font-semibold text-red-600">
      {{ errorMessage }}
    </h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mt-2">
      {{ errorDetail }}
    </p>
    <router-link to="/" class="mt-4 px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
      Go to Home
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  error: Object, // Accepts an error object
})

console.log(props.error)

// Extract error details safely
const errorMessage = computed(() => {
  return props.error?.status ? `Error ${props.error.status}. ` : 'Something went wrong!'
})

const errorDetail = computed(() => {
  return props.error?.response?.data?.message || 'Please try again later.'
})
</script>
