<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
    <MediaCard
      v-for="news in mediaList"
      :key="news.id"
      :id="news.id"
      :name="news.name"
      routerName="watch"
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
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useInfiniteQuery } from '@tanstack/vue-query'
import { getRealtedMedia } from '@/features/mediaApi'

import MediaCard from '@/components/players/MediaCard.vue'

// Fetch function with pagination
const fetchData = async ({ pageParam = 1 }) => {
  const response = await getRealtedMedia({
    page: pageParam,
    sort: 'id',
    order: 'desc',
    limit: 16,
  })
  return response
}

// Infinite Scroll Query
const { data, fetchNextPage, isLoading, isFetching, hasNextPage } = useInfiniteQuery({
  queryKey: ['relatedMedia'],
  queryFn: fetchData,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

// Flatten paginated data
const mediaList = computed(() => data.value?.pages.flatMap((page) => page.data) || [])

// Infinite Scroll Observer
const infiniteScrollTrigger = ref(null)
const observer = ref(null)

onMounted(() => {
  observer.value = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasNextPage.value && !isFetching.value) {
        console.log('goruldim')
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
