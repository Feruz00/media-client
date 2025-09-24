<template>
  <div class="w-full h-full">
    <ErrorPage v-if="isError" :error="error" />

    <DetailSkeleton v-else-if="isLoading" />

    <div v-if="isSuccess" class="flex flex-col lg:flex-row gap-6 p-4 lg:p-6">
      <!-- Video & Content (Same Column) -->
      <div class="flex-1 flex flex-col">
        <!-- Video Player -->
        <VideoPlayer :path="getStreamUrl(data.data.video.id)" :videoId="data.data.video.id" />

        <!-- Video Information -->
        <div class="mt-4 space-y-3">
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">
            {{ data.data.name }}
          </h1>
          <div class="w-full flex flex-row flex-wrap justify-between items-center">
            <!-- User Info -->
            <div class="flex items-center space-x-3">
              <img
                v-if="data.data.user?.picture"
                :src="getImageUrl(data.data.user.picture.small_path)"
                class="w-10 h-10 rounded-full"
                alt="User"
              />
              <div
                v-else
                class="w-10 h-10 flex items-center justify-center rounded-full bg-gray-800 text-white"
              >
                <UserOutlined class="text-2xl" />
              </div>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ data.data.user.fullName }} • {{ formatTimeAgo(data.data.createdAt) }}
              </p>
            </div>

            <div
              class="flex items-center gap-4 mt-4 border px-5 py-1 rounded-full dark:bg-gray-700 dark:text-white"
            >
              <div :class="{ 'text-blue-600': data.data.liked }" class="flex items-center gap-3">
                <LikeFilled
                  class="text-xl cursor-pointer"
                  v-if="data.data.liked"
                  @click="handleLike"
                />
                <LikeOutlined class="text-xl cursor-pointer" v-else @click="handleLike" />
                <span>
                  {{ data.data.likes && data.data.likes }}
                </span>
              </div>
              <p>|</p>
              <div
                :class="{ 'text-blue-600': data.data.liked === false }"
                class="flex items-center"
              >
                <DislikeFilled
                  class="text-xl cursor-pointer"
                  v-if="data.data.liked === false"
                  @click="handleDislike"
                />
                <DislikeOutlined class="text-xl cursor-pointer" v-else @click="handleDislike" />
              </div>
            </div>
          </div>

          <!-- Tags -->
          <div class="flex flex-wrap">
            <span
              v-for="tag in data.data.tags"
              :key="tag"
              class="px-1 py-1 dark:text-white text-sm rounded-md"
            >
              #{{ tag }}
            </span>
          </div>

          <!-- Description -->
          <p class="text-gray-800 dark:text-gray-300 text-sm leading-relaxed">
            {{ data.data.description }}
          </p>
        </div>
        <!-- 🚀 Write a Comment Section -->
        <div class="mt-6 bg-gray-100 dark:bg-gray-800 p-4 rounded-md" v-if="isLoggedIn">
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
                class="bg-blue-600 cursor-pointer text-white px-6 rounded py-0.5 hover:bg-blue-700"
              >
                Send
              </div>
            </div>
          </div>
        </div>
        <div class="hidden lg:block">
          <CommentsSection :mediaId="currentId" />
        </div>
      </div>

      <div class="w-full lg:w-96 bg-gray-100 dark:bg-nft-black-3 px-4 py-2">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Beýleki medialar:</h2>

        <div class="mt-4 space-y-4">
          <router-link
            v-for="newsItem in allNews"
            :key="newsItem.id"
            :to="{ name: $route.name, params: { id: newsItem.id } }"
            class="flex space-x-3 not-last:border-b pb-2 border-b-gray-400 dark:border-b-gray-600"
          >
            <!-- Video Thumbnail -->
            <div class="w-24 h-16 rounded-md object-cover bg-gray-300 overflow-hidden">
              <BlurredImage
                :path="newsItem.thumbnail.path"
                :small-path="newsItem.thumbnail.small_path"
              />
            </div>

            <!-- Video Details -->
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
                {{ newsItem.name }}
              </p>

              <div class="flex items-center gap-2 mt-1">
                <!-- User Profile Image or Icon -->
                <div
                  class="w-8 h-8 text-white rounded-full overflow-hidden bg-gray-800 dark:bg-gray-900 flex items-center justify-center"
                >
                  <BlurredImage
                    v-if="newsItem.user.picture"
                    :path="newsItem.user.picture.path"
                    :small-path="newsItem.user.picture.small_path"
                  />

                  <UserOutlined v-else class="text-lg" />
                </div>

                <!-- User Name & Time -->
                <p class="text-xs text-gray-600 dark:text-gray-400">
                  {{ newsItem.user?.fullName || 'Unknown' }} •
                  {{ formatTimeAgo(newsItem.createdAt) }}
                </p>
              </div>
            </div>
          </router-link>
          <div class="w-full flex justify-center my-3 items-center" v-if="isFetching">
            <div class="flex items-center justify-center">
              <div
                class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
              ></div>
            </div>
          </div>
          <div
            class="w-full lg:hidden border py-1 bg-gray-200 hover:bg-gray-300 transition-all duration-500 dark:text-white dark:bg-gray-700 dark:hover:bg-gray-800 rounded-full flex items-center justify-center cursor-pointer"
            @click="loadMore"
          >
            Beýleki medialary ýükle
          </div>
          <div ref="loadMoreTrigger" class="h-10 hidden lg:flex"></div>
        </div>
      </div>
      <div class="w-full lg:hidden">
        <CommentsSection :mediaId="currentId" :userId="userId" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import { computed, ref, onMounted, watchEffect, onBeforeUnmount } from 'vue'

import { getImageUrl, getStreamUrl, formatTimeAgo } from '@/utils/url'
import VideoPlayer from '@/components/players/VideoPlayer.vue'
import DetailSkeleton from '../views/Others/DetailSkeleton.vue'
import ErrorPage from '../views/Others/ErrorPage.vue'
import {
  UserOutlined,
  LikeOutlined,
  LikeFilled,
  DislikeFilled,
  DislikeOutlined,
} from '@ant-design/icons-vue'
import { createComment, getCommentReplies, getMediaComments } from '@/functions/api/commentApi'
import CommentsSection from '@/components/CommentsSection.vue'
import BlurredImage from '@/components/BlurredImage.vue'
import { likeMedia, dislikeMedia } from '@/functions/api/likeApi'
import { getRealtedMedia, getMedia } from './mediaApi'
import useAuthStore from '@/stores/auth'
const route = useRoute()
const loadMoreTrigger = ref(null)
const { isLoggedIn } = useAuthStore()

const currentId = ref(route.params.id)
const newComment = ref('') // Comment input

const props = defineProps({
  courseId: Number, // Accepts a Number
  userId: Number, // Accepts a Number
  recommendation: {
    // Accepts a Boolean, default is false
    type: Boolean,
    default: false,
  },
  type: String, // Accepts a String
})
watchEffect(() => {
  currentId.value = route.params.id // Update ID
})

const { isLoading, data, isError, error, isSuccess } = useQuery({
  queryKey: ['media', currentId],
  queryFn: () => getMedia(currentId.value),
  retry: false,
})

const fetchData = async ({ pageParam = 1 }) => {
  const response = await getRealtedMedia({
    page: pageParam,
    sort: 'id',
    order: 'desc',
    type: props.type,
    notId: currentId.value ? currentId.value : undefined,
    courseId: props.courseId ? props.courseId : undefined,
    userId: props.userId ? props.userId : undefined,
    limit: 10,
  })
  return response
}

const {
  data: news,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetching,
} = useInfiniteQuery({
  queryKey: ['media-list'],
  queryFn: fetchData,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})
const allNews = computed(() => news.value?.pages.flatMap((page) => page.data) || [])
const queryClient = useQueryClient()

const { mutate: postCommentMutation } = useMutation({
  mutationFn: (data) => createComment(data),
  onSuccess: () => {
    newComment.value = ''
    queryClient.invalidateQueries(['comments'])
  },
})
const { mutate: likeMutation } = useMutation({
  mutationFn: () => likeMedia(currentId.value),
  onMutate: async () => {
    await queryClient.cancelQueries(['media', currentId])

    const previousData = queryClient.getQueryData(['media', currentId])

    queryClient.setQueryData(['media', currentId], (oldData) => {
      if (!oldData) return
      return {
        ...oldData,
        data: {
          ...oldData.data,
          liked: true,
          likes: oldData.data.liked ? oldData.data.likes : oldData.data.likes + 1,
          dislike: oldData.data.liked === false ? oldData.data.dislike - 1 : oldData.data.dislike,
        },
      }
    })

    return { previousData }
  },
  onError: (err, variables, context) => {
    if (context?.previousData) {
      queryClient.setQueryData(['media', currentId], context.previousData)
    }
  },
  onSettled: () => {
    queryClient.invalidateQueries(['media', currentId])
  },
})

const { mutate: dislikeMutation } = useMutation({
  mutationFn: () => dislikeMedia(currentId.value),
  onMutate: async () => {
    await queryClient.cancelQueries(['media', currentId])

    const previousData = queryClient.getQueryData(['media', currentId])

    queryClient.setQueryData(['media', currentId], (oldData) => {
      if (!oldData) return
      return {
        ...oldData,
        data: {
          ...oldData.data,
          liked: false,
          likes: oldData.data.liked === true ? oldData.data.likes - 1 : oldData.data.likes,
          dislike: oldData.data.liked === false ? oldData.data.dislike : oldData.data.dislike + 1,
        },
      }
    })

    return { previousData }
  },
  onError: (err, variables, context) => {
    if (context?.previousData) {
      queryClient.setQueryData(['media', currentId], context.previousData)
    }
  },
  onSettled: () => {
    queryClient.invalidateQueries(['media', currentId])
  },
})

const handleLike = () => {
  if (!isLoggedIn) return
  if (!data.value?.data) return // Ensure data exists to prevent undefined errors

  // Optimistically update UI
  if (!data.value.data.liked) {
    data.value.data.likes = (data.value.data.likes || 0) + 1
    if (data.value.data.liked === false) {
      data.value.data.dislike = Math.max((data.value.data.dislike || 0) - 1, 0)
    }
  }
  data.value.data.liked = true // Mark as liked

  likeMutation() // Call API
}

const handleDislike = () => {
  if (!isLoggedIn) return
  if (!data.value?.data) return // Ensure data exists

  if (data.value.data.liked) {
    data.value.data.likes = Math.max((data.value.data.likes || 0) - 1, 0)
  }
  data.value.data.dislike = (data.value.data.dislike || 0) + 1
  data.value.data.liked = false // Mark as disliked

  dislikeMutation() // Call API
}
const postComment = () => {
  if (!newComment.value.trim()) return
  postCommentMutation({ mediaId: currentId.value, text: newComment.value })
}
const loadMore = () => {
  if (hasNextPage.value && !isFetchingNextPage.value) {
    fetchNextPage()
  }
}
const observer = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting && hasNextPage.value && !isFetchingNextPage.value) {
      fetchNextPage()
    }
  },
  {
    rootMargin: '0px 0px 0px 0px', // Trigger when 20% of the sentinel is visible
  },
)

onMounted(() => {
  if (loadMoreTrigger.value) {
    observer.observe(loadMoreTrigger.value)
  }
})
watchEffect(() => {
  if (loadMoreTrigger.value) {
    observer.observe(loadMoreTrigger.value)
  }
})

onBeforeUnmount(() => {
  if (loadMoreTrigger.value) {
    observer.unobserve(loadMoreTrigger.value)
  }
})
</script>

<style scoped>
/* Custom styles (if needed) */
</style>
