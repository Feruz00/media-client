<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white p-6">
    <div class="max-w-[1600px] mx-auto select-none">
      <div
        class="mb-6 flex items-center max-w-full gap-3 px-6 py-2 bg-white dark:bg-gray-800 rounded shadow-inner border border-gray-300 dark:border-gray-700"
      >
        <ArrowLeftOutlined
          @click="$router.go(-1)"
          class="cursor-pointer hover:text-blue-500 transition"
        />
        <h1 class="text-lg font-semibold">{{ data?.name || 'Loading...' }}</h1>
      </div>

      <p v-if="isError" class="text-center text-red-500">
        Failed to load course. Please try again.
      </p>

      <div
        v-if="isLoading"
        class="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        <div
          v-for="n in 4"
          :key="n"
          class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow animate-pulse"
        >
          <div class="h-40 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
          <div class="h-6 w-32 bg-gray-300 dark:bg-gray-700 rounded"></div>
        </div>
      </div>

      <div
        v-else
        class="grid grid-cols-4 max-large:grid-cols-3 max-normal:grid-cols-2 max-small:grid-cols-1 gap-4 mb-20"
      >
        <MediaCard
          v-for="media in course?.data"
          :key="media.id"
          :id="media.id"
          :href="{
            name: 'lessons-item-media',
            params: {
              courseId: $route.params.courseId,
              mediaId: media.id,
            },
          }"
          :title="media.title"
          :description="media.description"
          :teacher="media.teacher"
          :file="media.file"
          :date="media.createdAt"
          :duration="media.duration"
          :watchProgress="media.watchProgress"
        />
      </div>

      <div ref="infiniteScrollTrigger" class="h-10 w-full"></div>
      <div class="w-full flex justify-center my-3 items-center" v-if="isFetching">
        <div
          class="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import { getCourse } from './courseApi'
import MediaCard from '@/components/players/MediaCard.vue'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { getCourseMedias } from '../Media/mediaApi'

const route = useRoute()
const courseId = computed(() => route.params.courseId)
const data = ref(null)
const {
  data: course,
  isLoading,
  isError,
  refetch,
} = useQuery({
  queryKey: ['course', courseId],
  queryFn: () => getCourseMedias(courseId.value),
})

const reload = () => {
  if (course.value) {
    data.value = course.value.data[0].course
  }
}

watch(course, reload)

onMounted(() => {
  reload()
})
</script>

<style scoped>
.aspect-video {
  aspect-ratio: 16 / 9;
}
</style>
