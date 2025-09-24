<template>
  <div class="relative w-full h-44">
    <!-- Loading Spinner -->
    <div
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50"
    >
      <div
        class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>

    <!-- Video Player -->
    <video
      ref="videoPlayer"
      :src="videoUrl"
      class="w-full h-44 object-cover"
      autoplay
      muted
      playsinline
      @loadedmetadata="onMetadataLoaded"
      @timeupdate="updateProgress"
      @loadstart="showLoading"
      @waiting="showLoading"
      @canplay="hideLoading"
      @playing="hideLoading"
    ></video>

    <!-- Progress Bar -->
    <div class="absolute bottom-0 left-0 w-full h-1 bg-gray-700">
      <div class="h-full bg-red-500" :style="{ width: progressBarWidth }"></div>
    </div>

    <!-- Mute/Unmute Button -->
    <!-- <div
      class="absolute bottom-2 left-2 bg-black text-white bg-opacity-75 w-8 h-8 flex items-center justify-center rounded-full cursor-pointer z-50"
      @click.prevent="toggleMute"
    >
      <SoundFilled v-if="!isMuted" class="text-white text-xl" />
      <SoundOutlined v-else class="text-white text-xl" />
    </div> -->
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { LoadingOutlined, SoundFilled, SoundOutlined } from '@ant-design/icons-vue'

// Props
const props = defineProps({
  videoUrl: String,
})

// Refs
const videoPlayer = ref(null)
const isMuted = ref(true)
const isLoading = ref(true) // Loading state
const duration = ref('00:00')
const currentTime = ref('00:00')
const progressBarWidth = ref('0%')

// Show loading indicator
const showLoading = () => {
  //console.log('Mini player loading...')
  isLoading.value = true
}

// Hide loading indicator
const hideLoading = () => {
  //console.log('Mini player ready!')
  isLoading.value = false
}

// Toggle mute state
const toggleMute = () => {
  const video = videoPlayer.value
  if (video) {
    video.muted = !video.muted
    isMuted.value = video.muted
  }
}

// Format time (MM:SS)
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Handle metadata loaded event
const onMetadataLoaded = () => {
  const video = videoPlayer.value
  if (video) {
    duration.value = formatTime(video.duration)
  }
}

// Update progress bar
const updateProgress = () => {
  const video = videoPlayer.value
  if (video) {
    currentTime.value = formatTime(video.currentTime)
    progressBarWidth.value = `${(video.currentTime / video.duration) * 100}%`
  }
}

// Initialize video player
onMounted(() => {
  const video = videoPlayer.value
  if (video) {
    isMuted.value = false
  }
})
</script>

<style scoped>
/* Loading Spinner */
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
