<template>
  <div
    class="w-full max-w-[1600px] mx-auto px-6 py-16 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400"
  >
    <!-- Ant Design Icon: FolderOpenOutlined -->
    <FolderOpenOutlined class="text-4xl mb-4 text-blue-500" />

    <p class="text-xl font-semibold">No Media Found</p>
    <p class="mt-2 text-base">It seems like there are no media items available in this category.</p>
  </div>
</template>

<script setup>
import { FolderOpenOutlined } from '@ant-design/icons-vue'
</script>
