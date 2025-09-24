<template>
  <div ref="plyrContainer" class="plyr-container w-full relative">
    <!-- Loading Spinner (Centered Properly) -->
    <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center z-50">
      <div
        class="w-12 h-12 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>

    <!-- Video Player -->
    <video ref="videoElement" controls playsinline preload="metadata">
      <source :src="props.path" type="video/mp4" />
    </video>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import Plyr from 'plyr'
import 'plyr/dist/plyr.css'
import { updateWatch } from '@/functions/api/watchApi' // Ensure correct import path
import plyrIcons from '@/assets/plyr.svg'

Plyr.defaults.iconUrl = plyrIcons
const props = defineProps({
  path: String,
  videoId: Number, // Needed for watch progress tracking
})

const videoElement = ref(null)
let player = null
const isLoading = ref(true) // Show loader initially
let lastSentProgress = 0 // Track the last progress sent to avoid redundant requests

// Debugging: Log when loading state changes
const showLoading = () => {
  isLoading.value = true
}
const hideLoading = () => {
  isLoading.value = false
}

// Initialize Plyr Player
const initPlayer = async () => {
  await nextTick() // Ensure video element is ready

  if (videoElement.value) {
    if (!player) {
      player = new Plyr(videoElement.value)

      // Add event listeners for loading states
      videoElement.value.addEventListener('loadstart', showLoading)
      videoElement.value.addEventListener('waiting', showLoading)
      videoElement.value.addEventListener('stalled', showLoading)

      videoElement.value.addEventListener('canplay', hideLoading)
      videoElement.value.addEventListener('playing', hideLoading)

      // Track video progress
      videoElement.value.addEventListener('timeupdate', trackProgress)
    }
  }
}
const watchedSegments = new Set() // Store watched segments in memory

const trackProgress = async () => {
  if (!props.videoId || !videoElement.value) return

  const currentTime = Math.floor(videoElement.value.currentTime) // Round down to seconds
  const duration = Math.floor(videoElement.value.duration)

  if (!duration || isNaN(duration) || duration === 0) return

  watchedSegments.add(currentTime) // Mark this second as watched

  const watchedTime = watchedSegments.size // Unique seconds watched
  const progressPercent = Math.floor((watchedTime / duration) * 100)

  // Send progress update only if at least 5% more has been watched
  if (progressPercent >= lastSentProgress + 2) {
    lastSentProgress = progressPercent

    try {
      await updateWatch({
        videoId: props.videoId,
        watchedDuration: watchedTime,
      })
    } catch (error) {
      console.error('Error updating watch progress:', error)
    }
  }
}

const stop = () => {
  if (player) {
    player.pause()
  }
}
defineExpose({ stop })

// Watch for path changes to reload video
watch(
  () => props.path,
  async (newPath) => {
    isLoading.value = true

    if (videoElement.value) {
      videoElement.value.src = newPath
      await nextTick()
      videoElement.value.load()
    }
    initPlayer()
  },
)

// Mount player on component mount
onMounted(() => {
  initPlayer()
})

// Destroy player on component unmount
onBeforeUnmount(() => {
  if (player) {
    player.destroy()
  }
})
</script>

<style>
/* Fallback spinner animation */
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

.plyr__video-wrapper {
  max-height: 100%;
  aspect-ratio: 16 / 9;
}
</style>
