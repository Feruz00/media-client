<template>
  <div class="flex flex-row justify-end ml-4">
    <div class="flex items-center mr-2">
      <input
        type="checkbox"
        id="checkbox"
        class="hidden"
        @change="toggleDark()"
        :checked="isDark"
      />
      <label
        for="checkbox"
        class="flex items-center w-10 h-5 bg-gray-300 dark:bg-black rounded-2xl p-1 relative cursor-pointer"
      >
        <span class="text-xs">🌙</span>
        <span class="text-xs ml-auto">☀️</span>
        <div
          class="absolute top-[2px] left-[3px] bg-white rounded-full w-4 h-4 transition duration-500"
          :class="{ 'translate-x-5': isDark }"
        ></div>
      </label>
    </div>
  </div>
</template>

<script setup>
import { useDark, useToggle } from '@vueuse/core'

const isDark = useDark()
const toggleDark = useToggle(isDark)
</script>
