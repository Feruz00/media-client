<template>
  <SkeletionPage v-if="isFetching" />
  <Error :error="error" v-if="isError" />
  <div v-if="isSuccess" class="flex flex-col lg:flex-row gap-6 p-4 lg:p-6">
    <div class="flex-1 flex flex-col">
      <div class="aspect-video">
        <VideoPlayer :path="getStreamUrl(data.data.file.id)" :videoId="data.data.id" />
      </div>
      <div class="mt-4 space-y-3">
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ data.data.title }}
        </h1>
        <div class="w-full flex flex-row flex-wrap justify-between items-center">
          <!-- User Info -->
          <div class="flex items-center space-x-3">
            <p class="text-sm font-semibold text-gray-900 dark:text-white">
              {{ formatTimeAgo(data.data.createdAt) }}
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
            <div :class="{ 'text-blue-600': data.data.liked === false }" class="flex items-center">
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

      <div class="mt-6 bg-gray-100 dark:bg-gray-800 p-4 rounded-md" v-if="auth.isLoggedIn">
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
        <CommentsSection :mediaId="mediaId" />
      </div>
    </div>
    <div class="w-full lg:w-96 bg-gray-100 dark:bg-nft-black-3 px-4 py-2">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Beýleki medialar:</h2>

      <div class="mt-4 space-y-4">
        <router-link
          v-for="newsItem in allNews"
          :key="newsItem.id"
          :to="{
            name: 'teachers-item-media',
            params: { mediaId: newsItem.id, teacherId: $route.params.teacherId },
          }"
          class="flex space-x-3 not-last:border-b pb-2 border-b-gray-400 dark:border-b-gray-600"
        >
          <div class="w-24 h-16 rounded-md bg-gray-300 overflow-hidden relative">
            <BlurredImage :path="newsItem.file.screen" :small-path="newsItem.file.screen_small" />
            <!-- Red progress bar -->
            <div
              class="absolute bottom-0 left-0 h-[3px] bg-red-600"
              :style="{ width: (newsItem.watchProgress || 0) + '%' }"
            ></div>
          </div>

          <!-- Video Details -->
          <div class="flex-1">
            <p class="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
              {{ newsItem.title }}
            </p>

            <div class="flex items-center gap-2 mt-1">
              <!-- User Name & Time -->
              <p class="text-xs text-gray-600 dark:text-gray-400 flex justify-end">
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
      <CommentsSection :mediaId="mediaId" />
    </div>
  </div>
</template>

<script setup>
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useGetMedia } from '../Media/useMedia'
import useAuthStore from '@/stores/auth'
import { createComment } from '@/functions/api/commentApi'
import SkeletionPage from '@/components/Skeletons/SkeletionPage.vue'
import Error from '@/components/Error.vue'
import VideoPlayer from '@/components/players/VideoPlayer.vue'
import { DislikeFilled, DislikeOutlined, LikeFilled, LikeOutlined } from '@ant-design/icons-vue'
import CommentsSection from '@/components/CommentsSection.vue'
import { useDislike, useLike } from '../Like/useLikes'
import { formatTimeAgo, getStreamUrl } from '@/utils/url'
import { getAllCourseMedias } from '../Media/mediaApi'
import BlurredImage from '@/components/BlurredImage.vue'

const auth = useAuthStore()

const route = useRoute()
const currentId = computed(() => route.params.teacherId)
const mediaId = computed(() => route.params.mediaId)
const newComment = ref('') // Comment input

const loadMoreTrigger = ref(null)
const queryClient = useQueryClient()

const { isError, isSuccess, isFetching, data, error } = useGetMedia(mediaId)

const { mutate: likeFn, isPending: isLikePending } = useLike()
const { mutate: dislikeFn, isPending: isDislikePending } = useDislike()

const { mutate: postCommentMutation } = useMutation({
  mutationFn: (data) => createComment(data),
  onSuccess: () => {
    newComment.value = ''
    queryClient.invalidateQueries(['comments'])
  },
})

const postComment = () => {
  if (!newComment.value.trim()) return
  postCommentMutation({ mediaId: mediaId.value, text: newComment.value })
}

const handleLike = () => {
  if (!auth.user) return
  likeFn(mediaId.value, {
    onSettled: () => {
      queryClient.invalidateQueries(['media', mediaId])
    },
  })
}
const handleDislike = () => {
  if (!auth.user) return
  dislikeFn(mediaId.value, {
    onSettled: () => {
      queryClient.invalidateQueries(['media', mediaId])
    },
  })
}

const fetchData = async ({ pageParam = 1 }) => {
  const response = await getAllCourseMedias({
    page: pageParam,
    sort: 'id',
    order: 'desc',
    maxId: mediaId.value,
    teacherIds: currentId.value,
    limit: 10,
  })
  return response
}

const {
  data: media,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetching: isFetchingMedias,
} = useInfiniteQuery({
  queryKey: ['teacher-media-list', currentId, mediaId],
  queryFn: fetchData,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

const allNews = computed(() => media.value?.pages.flatMap((page) => page.data) || [])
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
