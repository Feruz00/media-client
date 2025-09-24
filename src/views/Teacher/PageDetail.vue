<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
    <div class="max-w-6xl mx-auto p-4">
      <!-- Teacher Info -->
      <div
        class="flex flex-col items-center sm:flex-row sm:items-start gap-4 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md"
      >
        <div class="w-32 h-32 rounded-full border overflow-hidden">
          <BlurredImage
            :path="data?.data?.image?.path"
            :smallPath="data?.data?.image?.small_path"
          />
        </div>

        <div>
          <h1 class="text-2xl font-bold">{{ data?.data?.fullName }}</h1>
          <p class="text-gray-600 dark:text-gray-400">{{ data?.data?.jobName }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-300">
            Kafedra: {{ data?.data?.department?.name }}
          </p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="mt-6 border-b border-gray-300 dark:border-gray-700 flex">
        <button
          @click="selectedTab = 'courses'"
          class="px-6 py-2 text-lg font-semibold transition-all cursor-pointer"
          :class="
            selectedTab === 'courses'
              ? 'border-b-1 border-blue-500 text-blue-500'
              : 'text-gray-500 dark:text-gray-400'
          "
        >
          Dersler
        </button>
        <button
          @click="selectedTab = 'videos'"
          class="px-6 py-2 text-lg font-semibold transition-all cursor-pointer"
          :class="
            selectedTab === 'videos'
              ? 'border-b-1 border-blue-500 text-blue-500'
              : 'text-gray-500 dark:text-gray-400'
          "
        >
          Wideolar
        </button>
      </div>

      <!-- Videos Grid -->
      <div v-if="selectedTab === 'videos' && filteredVideos.length" class="mt-6">
        <h2 class="text-xl font-semibold mb-4">Wideolar</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <router-link
            v-for="media in filteredVideos"
            :key="media.id"
            :to="{
              name: 'teachers-item-media',
              params: {
                teacherId: $route.params.teacherId,
                mediaId: media.id,
              },
            }"
            class="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden"
          >
            <div class="w-full h-40 object-cover">
              <BlurredImage :path="media?.file?.screen" :smallPath="media?.file?.screen_small" />
            </div>
            <div class="p-4">
              <h3 class="font-semibold">{{ media.title }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {{ media.description }}
              </p>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Courses Section -->
      <div v-if="selectedTab === 'courses' && filteredCourses.length" class="mt-6">
        <h2 class="text-xl font-semibold mb-4">Dersler</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <router-link
            v-for="course in filteredCourses"
            :key="course.id"
            :to="{ name: 'lessons-item', params: { courseId: course.id } }"
            class="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden"
          >
            <div class="p-4">
              <h3 class="font-semibold">{{ course.name }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ course.description }}</p>
            </div>
          </router-link>
        </div>
      </div>

      <!-- No Content Message -->
      <p
        v-if="selectedTab === 'videos' && !filteredVideos.length"
        class="mt-6 text-center text-gray-500"
      >
        No videos available.
      </p>
      <p
        v-if="selectedTab === 'shorts' && !filteredShorts.length"
        class="mt-6 text-center text-gray-500"
      >
        No shorts available.
      </p>
      <p
        v-if="selectedTab === 'courses' && !filteredCourses.length"
        class="mt-6 text-center text-gray-500"
      >
        No courses available.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import { getTeacher } from './teacherApi'
import BlurredImage from '@/components/BlurredImage.vue'

const route = useRoute()
const selectedTab = ref('courses') // Default tab is "Videos"

const { isLoading, data } = useQuery({
  queryKey: ['teacher', route.params],
  queryFn: () => getTeacher(route.params.teacherId),
})

// Safely filter media
const filteredVideos = computed(() => data?.value?.data.media || [])

// Assuming courses are available in the data object
const filteredCourses = computed(() => data?.value?.data.courses || [])
</script>
