<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
    <MediaCard
      v-for="news in allNews"
      :key="news.id"
      :id="news.id"
      :name="news.name"
      routerName="news-item"
      :user="news.user"
      :thumbnail="news.thumbnail"
      :video="news.video"
      :date="news.createdAt"
    />

    <div ref="infiniteScrollTrigger" class="h-10 w-full"></div>
  </div>
  <div class="w-full flex justify-center my-3 items-center" v-if="isFetching">
    <div class="flex items-center justify-center">
      <div
        class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useInfiniteQuery } from '@tanstack/vue-query'
import { LoadingOutlined } from '@ant-design/icons-vue'

import { getImageUrl, getStreamUrl } from '@/utils/url'
import MediaCard from '@/components/players/MediaCard.vue'
// import P{}

import { getRealtedMedia } from '../../features/mediaApi'

const fetchData = async ({ pageParam = 1 }) => {
  const response = await getRealtedMedia({
    page: pageParam,
    sort: 'id',
    order: 'desc',
    limit: 16,
    type: 'news',
  })
  return response
}

const { data, fetchNextPage, hasNextPage, isFetching } = useInfiniteQuery({
  queryKey: ['news'],
  queryFn: fetchData,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

// Flatten data array
const allNews = computed(() => data.value?.pages.flatMap((page) => page.data) || [])

// Handle hover effect
const activeVideo = ref({})
const loadedImages = ref({})

const playVideo = (videoId, newsId) => {
  if (videoId) {
    activeVideo.value = { ...activeVideo.value, [newsId]: true }
  }
}

const stopVideo = (newsId) => {
  activeVideo.value = { ...activeVideo.value, [newsId]: false }
}

// Infinite Scroll with Intersection Observer
const infiniteScrollTrigger = ref(null)
const observer = ref(null)

onMounted(() => {
  observer.value = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasNextPage.value && !isFetching.value) {
        fetchNextPage()
      }
    },
    { rootMargin: '100px' },
  )

  if (infiniteScrollTrigger.value) {
    observer.value.observe(infiniteScrollTrigger.value)
  }
})

onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect()
  }
})
</script>

<style scoped>
.opacity-0 {
  opacity: 0;
}

.opacity-100 {
  opacity: 1;
}

.aspect-video {
  aspect-ratio: 16 / 9;
}
</style>
