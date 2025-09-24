<template>
  <router-link :to="props.href">
    <div
      class="relative w-full cursor-pointer group overflow-hidden rounded-xl shadow hover:shadow-gray-50 dark:hover:shadow-gray-500 border border-gray-300 bg-gray-50 dark:border-none dark:bg-nft-black-3"
      @mouseenter="playVideo"
      @mouseleave="stopVideo"
    >
      <!-- Video Player (shown on hover) -->
      <div class="relative">
        <MiniVideoPlayer
          v-if="isPlaying"
          :video-url="getStreamUrl(props.file?.id)"
          @loading="isLoading = true"
          @loaded="isLoading = false"
        />

        <!-- Thumbnail (shown when not playing) -->
        <div class="w-full h-44" v-else>
          <BlurredImage :path="props.file.screen" :smallPath="props.file.screen_small" alt="User" />
        </div>

        <!-- Video Duration -->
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
      <div class="absolute bottom-0 left-0 w-full h-1 bg-gray-500 dark:bg-gray-700">
        <div
          class="h-full bg-red-600 transition-all duration-300"
          :style="{ width: `${props.watchProgress}%` }"
        ></div>
      </div>

      <!-- Video Info -->

      <div class="flex p-3 flex-col">
        <div class="flex flex-row">
          <div
            class="w-10 min-w-10 h-10 min-h-10 flex items-center justify-center rounded-full bg-gray-800 dark:bg-gray-900 text-white overflow-hidden"
          >
            <BlurredImage
              v-if="props.teacher"
              :path="props.teacher.image.path"
              :smallPath="props.teacher.image.small_path"
              alt="User"
            />
            <UserOutlined v-else class="text-2xl" />
          </div>

          <!-- Video Details -->
          <div class="flex-1 ml-3">
            <h3 class="text-sm font-semibold dark:text-white truncate">{{ props.title }}</h3>
            <p class="text-xs text-gray-700 dark:text-white">
              {{ props.teacher?.fullName }} • {{ formatTimeAgo(props.date) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getImageUrl, getStreamUrl, formatTimeAgo } from '@/utils/url'
import { UserOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import MiniVideoPlayer from './MiniVideoPlayer.vue'
import useAuthStore from '@/stores/auth'
import BlurredImage from '../BlurredImage.vue'
import { usePlaybackStore } from '@/stores/playback'

const playbackStore = usePlaybackStore()

const props = defineProps({
  id: String,

  href: {
    type: Object,
    default: {},
  },
  title: String,
  teacher: Object,
  file: Object,
  date: String,
  duration: Number,
  watchProgress: Number,
  description: String,
})

const loaded = ref(false)

const isPlaying = ref(false)
const isLoading = ref(false)

const progressBarWidth = ref('0%')
const { isLoggedIn } = useAuthStore()

// Format video duration (MM:SS)
const formatDuration = (seconds) => {
  if (!seconds) return '00:00'
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

watch(
  () => playbackStore.activeCardId,
  (newId) => {
    isPlaying.value = newId === props.id
  },
  { immediate: true },
)

const playVideo = () => {
  if (props.file?.id && isLoggedIn) {
    playbackStore.setActiveCard(props.id)
  }
}

const stopVideo = () => {
  if (playbackStore.activeCardId === props.id) {
    playbackStore.clearActiveCard()
  }
}
</script>

<style scoped>
.opacity-0 {
  opacity: 0;
}
.opacity-100 {
  opacity: 1;
}
</style>
