<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
    <div v-for="i in 12" :key="i" class="space-y-3 animate-pulse">
      <!-- Thumbnail Skeleton -->
      <div class="w-full h-40 bg-gray-300 rounded-lg"></div>

      <!-- Title Skeleton -->
      <div class="w-3/4 h-4 bg-gray-300 rounded-md"></div>

      <!-- Description Skeleton -->
      <div class="w-1/2 h-4 bg-gray-300 rounded-md"></div>
    </div>
  </div>
</template>

<style scoped>
/* Pulse animation for loading effect */
@keyframes pulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.6;
  }
}
.animate-pulse {
  animation: pulse 1.5s infinite ease-in-out;
}
</style>
