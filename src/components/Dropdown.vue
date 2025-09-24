<template>
  <div class="relative">
    <button @click="toggleDropdown" class="focus:outline-none">
      <slot name="button"></slot>
    </button>

    <transition name="fade">
      <div
        v-if="isOpen"
        ref="dropdownMenu"
        class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border dark:border-gray-700 shadow-lg rounded-lg z-50"
      >
        <!-- 🔻 Triangle (Correctly Positioned & Rotated) -->
        <!-- <div
          class="absolute w-4 h-4 -top-2 right-4 rotate-45 bg-white border-l border-t border-gray-300 dark:border-gray-700 dark:bg-gray-800"
        ></div> -->

        <slot name="menu"></slot>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { onClickOutside } from '@vueuse/core'
import { ref } from 'vue'

const isOpen = ref(false)

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

// Close dropdown when clicking outside
onClickOutside(() => (isOpen.value = false))
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.2s ease-in-out,
    transform 0.2s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
