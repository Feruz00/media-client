<template>
  <div
    class="relative flex flex-row items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 p-4 overflow-hidden gap-5"
  >
    <transition :name="transitionName" mode="out-in">
      <div
        :key="current"
        @click="togglePlay"
        class="transition-all duration-500 w-[90vw] max-w-[400px] h-[80vh] max-h-[700px] bg-black rounded-lg overflow-hidden shadow-xl ease-in-out relative"
      >
        <template v-if="isLoading">
          <div class="absolute inset-0 flex items-center justify-center">
            <div
              class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
            ></div>
          </div>
        </template>

        <template v-else-if="isSuccess">
          <video
            ref="videoPlayer"
            :src="getStreamUrl(data.data.file.id)"
            autoplay
            loop
            playsinline
            @timeupdate="updateProgress"
            @loadeddata="videoLoaded = true"
            class="w-full h-full object-cover"
          ></video>

          <!-- Progress Bar -->
          <div class="absolute bottom-0 left-0 w-full">
            <div class="h-1 bg-gray-700">
              <div
                class="h-full bg-red-500 transition duration-150"
                :style="{ width: progress + '%' }"
              ></div>
            </div>
          </div>

          <!-- Pause Overlay -->
          <div v-if="!videoLoaded" class="absolute inset-0 flex items-center justify-center">
            <div
              class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
            ></div>
          </div>
          <transition name="fade">
            <div
              v-if="isPaused"
              class="absolute inset-0 flex items-center justify-center bg-black/30 text-white"
            >
              <PauseOutlined class="text-white text-6xl" />
            </div>
          </transition>

          <!-- Meta Info -->
          <div class="absolute inset-0 flex flex-col justify-between p-4 text-white">
            <div class="flex items-center space-x-3">
              <div
                class="w-10 h-10 bg-gray-800 rounded-full flex items-center overflow-hidden justify-center"
              >
                <BlurredImage
                  v-if="data.data.user?.picture"
                  :path="data.data.user.picture.path"
                  :small-path="data.data.user.picture.small_path"
                />
                <UserOutlined v-else class="text-lg text-white" />
              </div>
              <div class="flex flex-col">
                <span class="font-semibold text-sm">{{ data.data.user?.fullName }}</span>
                <span class="text-xs text-gray-300">{{ data.data.name }}</span>
              </div>
            </div>

            <div class="flex justify-end">
              <div class="flex flex-col items-center space-y-4">
                <!-- Prev / Next -->
                <button
                  v-if="data.prev"
                  @click.stop="goPrev"
                  class="absolute top-1/3 right-4 p-2 bg-gray-700 rounded-full hover:bg-gray-600"
                >
                  <ArrowUpOutlined class="text-white text-xl" />
                </button>
                <button
                  v-if="data.next"
                  @click.stop="goNext"
                  class="absolute bottom-1/3 right-4 p-2 bg-gray-700 rounded-full hover:bg-gray-600"
                >
                  <ArrowDownOutlined class="text-white text-xl" />
                </button>

                <!-- Like -->
                <button
                  @click.stop="toggleLike"
                  class="flex flex-col items-center hover:scale-110 transition"
                >
                  <LikeOutlined v-if="!data.data.liked" class="text-2xl" />
                  <LikeFilled v-else class="text-2xl text-red-500" />
                  <span class="text-sm">{{ data.data.likeCount }}</span>
                </button>

                <!-- Comment -->
                <button
                  @click.stop="toggleComments"
                  class="flex flex-col items-center hover:scale-110 transition"
                >
                  <CommentOutlined class="text-2xl" />
                  <span class="text-sm">{{ data.data.commentCount }}</span>
                </button>
              </div>
            </div>
          </div>
        </template>
      </div>
    </transition>

    <!-- Comments Panel -->
    <transition name="slide-in">
      <div
        v-if="showComments"
        class="relative w-[90vw] max-w-[400px] h-[80vh] max-h-[700px] bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden shadow-xl p-4 overflow-y-auto"
      >
        <button @click="toggleComments" class="absolute top-2 right-4 text-2xl dark:text-white">
          ✕
        </button>

        <div v-if="isLoggedIn" class="mt-6 bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
          <div class="flex flex-row gap-5">
            <input
              v-model="newComment"
              @keyup.enter="postComment"
              placeholder="Write your comment..."
              class="flex-1 px-1 py-1.5 border-b border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white focus:border-blue-500 outline-none"
            />
            <div class="flex items-end">
              <div
                @click="postComment"
                class="bg-blue-600 text-white px-6 py-0.5 rounded cursor-pointer hover:bg-blue-700"
              >
                Send
              </div>
            </div>
          </div>
        </div>

        <CommentsSection :mediaId="current" />
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { getShort } from './shortsApi'
import { getStreamUrl } from '@/utils/url'
import { createComment } from '@/functions/api/commentApi'
import { likeMedia } from '@/functions/api/likeApi'
import useAuthStore from '@/stores/auth'
import BlurredImage from '@/components/BlurredImage.vue'
import CommentsSection from '@/components/CommentsSection.vue'
import {
  UserOutlined,
  LikeOutlined,
  LikeFilled,
  CommentOutlined,
  PauseOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()
const videoPlayer = ref(null)
const videoLoaded = ref(false)
const isPaused = ref(false)
const showComments = ref(false)
const newComment = ref('')
const transitionName = ref('slide-down')

const current = computed(() => route.params.mediaId)
const { isLoggedIn } = useAuthStore()

const { isLoading, data, isSuccess } = useQuery({
  queryKey: () => ['short', current.value],
  queryFn: () => getShort(current.value),
  enabled: !!current.value,
  staleTime: 1000 * 60,
})

const progress = ref(0)
const updateProgress = () => {
  if (!videoPlayer.value || !videoPlayer.value.duration) return
  const percentage = (videoPlayer.value.currentTime / videoPlayer.value.duration) * 100
  progress.value = percentage
  if (percentage >= 100) goNext()
}

const goNext = () => {
  if (data.value?.next) {
    router.push({ name: 'shorts-item', params: { mediaId: data.value.next.id } })
    videoLoaded.value = false
    transitionName.value = 'slide-up'
  }
}

const goPrev = () => {
  if (data.value?.prev) {
    router.push({ name: 'shorts-item', params: { mediaId: data.value.prev.id } })
    videoLoaded.value = false
    transitionName.value = 'slide-down'
  }
}

const togglePlay = () => {
  if (!videoPlayer.value) return
  if (videoPlayer.value.paused) {
    videoPlayer.value.play()
    isPaused.value = false
  } else {
    videoPlayer.value.pause()
    isPaused.value = true
    setTimeout(() => (isPaused.value = false), 1000)
  }
}

const toggleComments = () => {
  showComments.value = !showComments.value
}

const { mutate: postCommentMutation } = useMutation({
  mutationFn: (data) => createComment(data),
  onSuccess: () => {
    newComment.value = ''
    queryClient.invalidateQueries(['comments', current.value])
  },
})

const postComment = () => {
  if (!isLoggedIn || !newComment.value.trim()) return
  postCommentMutation({ mediaId: current.value, text: newComment.value })
}

const { mutate: likeMutation } = useMutation({
  mutationFn: () => likeMedia(current.value),
  onMutate: async () => {
    await queryClient.cancelQueries(['short', current.value])
    const prev = queryClient.getQueryData(['short', current.value])

    queryClient.setQueryData(['short', current.value], (old) => {
      if (!old) return
      return {
        ...old,
        data: {
          ...old.data,
          liked: true,
          likeCount: (old.data.likeCount || 0) + 1,
        },
      }
    })

    return { prev }
  },
  onError: (_, __, ctx) => {
    if (ctx?.prev) {
      queryClient.setQueryData(['short', current.value], ctx.prev)
    }
  },
  onSettled: () => {
    queryClient.invalidateQueries(['short', current.value])
  },
})

const toggleLike = () => {
  if (!isLoggedIn || data.value?.data?.liked) return
  likeMutation()
}

watch(
  () => route.params.mediaId,
  () => {
    videoLoaded.value = false
    showComments.value = false
  },
)

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange)
  document.addEventListener('keydown', handleKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  document.removeEventListener('keydown', handleKeyDown)
})

const handleVisibilityChange = () => {
  if (document.hidden && videoPlayer.value) {
    videoPlayer.value.pause()
    isPaused.value = true
  } else if (!document.hidden && videoPlayer.value && !isPaused.value) {
    videoPlayer.value.play()
  }
}

const handleKeyDown = (e) => {
  if (e.key === 'ArrowUp') goPrev()
  if (e.key === 'ArrowDown') goNext()
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-in-enter-active,
.slide-in-leave-active {
  transition:
    transform 0.3s ease-in-out,
    opacity 0.3s ease-in-out;
}
.slide-in-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-in-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active,
.slide-down-enter-active,
.slide-down-leave-active {
  transition:
    transform 0.4s ease-in-out,
    opacity 0.4s ease-in-out;
}
.slide-up-enter-from {
  transform: translateY(100%);
  opacity: 0;
}
.slide-up-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
.slide-down-enter-from {
  transform: translateY(-100%);
  opacity: 0;
}
.slide-down-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
