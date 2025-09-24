<script setup>
import SkeletonLoader from './SkeletonLoader.vue'
const props = defineProps({
  count: {
    type: Number,
    default: 16, // Default value if count is not provided
  },
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
    <div
      class="h-54 flex flex-col bg-white rounded gap-2 shadow-md border py-4 px-2"
      v-for="i in props.count"
      :key="i"
    >
      <div class="h-44 w-full">
        <SkeletonLoader class="w-full h-full" />
      </div>
      <div class="flex flex-col gap-1 justify-between">
        <SkeletonLoader class="w-11/12 h-4" />
        <SkeletonLoader class="w-1/2 h-4" />
      </div>
    </div>
  </div>
</template>
