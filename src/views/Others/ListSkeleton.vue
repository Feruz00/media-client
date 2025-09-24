<template>
  <div class="p-6 space-y-4">
    <!-- Title Skeleton -->
    <div class="w-48 h-6 bg-gray-300 rounded-md animate-pulse"></div>

    <!-- News Card Skeletons -->
    <div v-for="i in 6" :key="i" class="flex space-x-4">
      <div class="w-32 h-24 bg-gray-300 rounded-md animate-pulse"></div>
      <div class="flex-1 space-y-2">
        <div class="w-3/4 h-4 bg-gray-300 rounded-md animate-pulse"></div>
        <div class="w-1/2 h-4 bg-gray-300 rounded-md animate-pulse"></div>
      </div>
    </div>
  </div>
</template>
