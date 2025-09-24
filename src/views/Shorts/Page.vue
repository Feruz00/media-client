<template>
  <div :class="{ dark: isDark }">
    <div
      class="flex flex-col items-center justify-center h-screen bg-white text-black dark:bg-black dark:text-white"
    >
      <!-- Loading Skeleton (Like YouTube Shorts) -->
      <div class="flex flex-col space-y-5 w-full max-w-md px-4">
        <div class="w-full h-96 bg-gray-300 dark:bg-gray-700 rounded-md animate-pulse"></div>
        <div class="w-3/4 h-5 bg-gray-200 dark:bg-gray-600 rounded-md animate-pulse"></div>
        <div class="w-1/2 h-5 bg-gray-200 dark:bg-gray-600 rounded-md animate-pulse"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getFirstShort } from './shortsApi'

const router = useRouter()

onMounted(() => {
  getFirstShort().then(({ data }) => {
    router.push({ name: 'shorts-item', params: { mediaId: data } })
  })
})
</script>
