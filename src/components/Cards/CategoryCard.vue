<template>
  <router-link :to="props.href">
    <div
      class="relative w-full max-small:max-w-lg mx-auto cursor-pointer group overflow-hidden rounded-xl shadow hover:shadow-gray-50 dark:hover:shadow-gray-500 border border-gray-300 bg-gray-50 dark:border-none dark:bg-nft-black-3"
      @mouseenter="playVideo"
      @mouseleave="stopVideo"
    >
      <div class="relative">
        <!-- Video Player -->
        <MiniVideoPlayer
          v-if="isPlaying"
          :video-url="getStreamUrl(props.video?.id)"
          @loading="isLoading = true"
          @loaded="isLoading = false"
        />

        <!-- Image fallback -->
        <div class="w-full h-44" v-else>
          <BlurredImage :path="props.screen" :smallPath="props.screenSmall" alt="User" />
        </div>

        <!-- Duration Label -->
        <div
          class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded"
        >
          {{ formatDuration(props.duration) }}
        </div>

        <!-- Loading Spinner -->
        <div
          v-if="isLoading"
          class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50"
        >
          <LoadingOutlined class="text-white text-3xl animate-spin" />
        </div>
      </div>
      <!-- Red Progress Bar -->
      <div
        v-if="props.watchProgress > 0"
        class="absolute bottom-0 left-0 w-full h-1 bg-gray-500 dark:bg-gray-700"
      >
        <div
          class="h-full bg-red-600 transition-all duration-300"
          :style="{ width: `${props.watchProgress}%` }"
        ></div>
      </div>
      <!-- Title and Description -->
      <div class="flex py-2">
        <div class="flex-1 ml-3">
          <div class="flex flex-row justify-between gap-2 items-center">
            <h3 class="text-sm font-semibold dark:text-white line-clamp-1">
              {{ props.title }}
            </h3>
            <p class="text-xs text-gray-700 dark:text-white mr-2">
              {{ formatTimeAgo(props.date) }}
            </p>
          </div>
          <h3 class="text-xs dark:text-white line-clamp-1 mr-2">
            {{ props.description }}
          </h3>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getStreamUrl, formatTimeAgo } from '@/utils/url'
import { LoadingOutlined } from '@ant-design/icons-vue'

import useAuthStore from '@/stores/auth'
import { usePlaybackStore } from '@/stores/playback'

import MiniVideoPlayer from '../players/MiniVideoPlayer.vue'
import BlurredImage from '../BlurredImage.vue'

const playbackStore = usePlaybackStore()
const { isLoggedIn } = useAuthStore()

const props = defineProps({
  id: String,
  title: String,
  description: String,
  user: Object,
  screen: String,
  screenSmall: String,
  video: {
    type: Object,
    default: () => ({}),
  },
  href: {
    type: Object,
    default: () => ({}),
  },
  date: String,
  duration: {
    type: Number,
    default: 0,
  },
  watchProgress: {
    type: Number,
    default: 0,
  },
})

const isPlaying = ref(false)
const isLoading = ref(false)
const isHovered = ref(false)

// Duration formatter
const formatDuration = (seconds) => {
  if (!seconds) return '00:00'
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Update isPlaying only if active and hovered
watch(
  () => playbackStore.activeCardId,
  (newId) => {
    isPlaying.value = newId === props.id && isHovered.value
  },
  { immediate: true },
)

// Hover logic
const playVideo = () => {
  isHovered.value = true
  if (props.video?.id && isLoggedIn) {
    playbackStore.setActiveCard(props.id)
  }
}

const stopVideo = () => {
  isHovered.value = false
  setTimeout(() => {
    if (!isHovered.value && playbackStore.activeCardId === props.id) {
      playbackStore.clearActiveCard()
    }
  }, 50) // slight delay ensures smoother exit
}
</script>

<style scoped>
/* Optional spinner animation */
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
