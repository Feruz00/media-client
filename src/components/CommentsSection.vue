<template>
  <div class="mt-6">
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Comments</h2>

    <div class="mt-4">
      <CommentItem
        v-for="(comment, index) in comments"
        :key="comment.id"
        :id="comment.id"
        :comment="comment"
        :isLastComment="index === comments.length - 1"
        :answer="true"
      />
    </div>
    <div class="w-full flex items-center justify-center" v-if="isFetching">
      <div
        class="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>

    <div ref="loadMoreTrigger" class="h-10"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useInfiniteQuery } from '@tanstack/vue-query'
import { getMediaComments } from '@/functions/api/commentApi'
import CommentItem from './CommentItem.vue'

const props = defineProps({ mediaId: String })
const loadMoreTrigger = ref(null)

const fetchComments = async ({ pageParam = 1 }) => {
  const response = await getMediaComments(props.mediaId, {
    page: pageParam,
    limit: 10,
  })
  return response
}

const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetching } = useInfiniteQuery({
  queryKey: ['comments', props.mediaId],
  queryFn: fetchComments,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

// Flatten comments array
const comments = computed(() => data.value?.pages.flatMap((page) => page.data) || [])

// Infinite scrolling
onMounted(() => {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && hasNextPage.value && !isFetchingNextPage.value) {
      fetchNextPage()
    }
  })

  if (loadMoreTrigger.value) {
    observer.observe(loadMoreTrigger.value)
  }
})
</script>
