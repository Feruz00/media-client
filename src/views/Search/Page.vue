<template>
  <div class="w-full max-w-[1600px] mx-auto px-6 relative group my-4 select-none">
    <!-- Filter Buttons -->
    <div class="flex gap-3 mb-6 overflow-x-auto no-scrollbar">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        @click.prevent="() => handleClick(tab.name)"
        :class="[
          'px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap cursor-pointer',
          activeTab === tab.name
            ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
        ]"
      >
        {{ tab.label }}
      </button>
    </div>

    <h2 class="text-xl font-bold mb-4 text-gray-900 dark:text-white">
      Search Results for "{{ route.query.query }}"
    </h2>

    <!-- 🔄 Skeleton Loader -->
    <div v-if="isLoading" class="space-y-4">
      <div v-for="n in 6" :key="n" class="flex animate-pulse space-x-4">
        <div class="w-40 h-24 bg-gray-300 dark:bg-gray-700 rounded-md"></div>
        <div class="flex-1 space-y-2 py-1">
          <div class="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
          <div class="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    </div>

    <!-- ❌ No Results -->
    <div v-else-if="!isLoading && medias.length === 0" class="text-center">
      <p class="text-gray-600 dark:text-gray-300">No results found.</p>
    </div>

    <!-- ✅ Results -->
    <div v-else class="space-y-4">
      <div v-for="media in medias" :key="media.id">
        <router-link
          :to="getMediaLink(media)"
          class="flex space-x-4 p-4 rounded-lg transition-transform hover:scale-[1.02] hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <!-- Thumbnail / Image -->
          <div class="w-40 h-24 object-cover rounded-md overflow-hidden shrink-0">
            <BlurredImage
              v-if="activeTab === 'media'"
              :path="media.file.screen"
              :smallPath="media.file.screen_small"
            />
            <BlurredImage
              v-else-if="activeTab === 'teachers'"
              :path="media.image?.path"
              :smallPath="media.image?.small_path"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-500"
            >
              📘
            </div>
          </div>

          <!-- Text Content -->
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">
              {{ media.title || media.fullName }}
            </h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {{ media.description || media.jobName }}
            </p>
            <span v-if="media.department" class="text-sm text-gray-600 dark:text-gray-400">
              Kafedra: {{ media.department.name }}
            </span>
          </div>
        </router-link>
      </div>
    </div>

    <!-- Infinite Scroll Trigger -->
    <div ref="loadMoreTrigger" class="h-10 mt-4"></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInfiniteQuery } from '@tanstack/vue-query'
import { searchMedias } from '../../features/mediaApi'
import BlurredImage from '../../components/BlurredImage.vue'

const route = useRoute()
const router = useRouter()
const loadMoreTrigger = ref(null)

const tabs = [
  { name: 'media', label: 'Media' },
  { name: 'teachers', label: 'Mugallymlar' },
  { name: 'courses', label: 'Dersler' },
]

const activeTab = ref(route.query.type || 'media')
const searchQuery = ref(route.query.query || '')

const handleClick = (name) => {
  activeTab.value = name
  const query = route.query
  router.push({ query: { ...query, type: name } })
}

const { data, fetchNextPage, isLoading, refetch } = useInfiniteQuery({
  queryKey: ['searchResults', searchQuery, activeTab],
  queryFn: async ({ pageParam = 1 }) => {
    return searchMedias({
      query: searchQuery.value,
      page: pageParam,
      limit: 10,
      type: activeTab.value,
    })
  },
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

const medias = ref([])

watch(data, (newData) => {
  if (newData) {
    medias.value = newData.pages.flatMap((page) => page.data)
  }
})

// watch(searchQuery, () => {
//   medias.value = []
//   refetch()
// })

watch(
  () => route.query,
  () => {
    if (route.query.query) {
      searchQuery.value = route.query.query
    }
  },
)
onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        fetchNextPage()
      }
    },
    { rootMargin: '100px' },
  )
  if (loadMoreTrigger.value) {
    observer.observe(loadMoreTrigger.value)
  }
})

const getMediaLink = (media) => {
  if (activeTab.value === 'media') {
    return media.categoryId
      ? {
          name: 'category-media',
          params: {
            categoryId: media.categoryId,
            mediaId: media.id,
          },
        }
      : {
          name: 'lessons-item-media',
          params: {
            courseId: media.courseId,
            mediaId: media.id,
          },
        }
  }

  if (activeTab.value === 'teachers') {
    return {
      name: 'teachers-item',
      params: {
        teacherId: media.id,
      },
    }
  }

  if (activeTab.value === 'courses') {
    return {
      name: 'lessons-item',
      params: {
        courseId: media.id,
      },
    }
  }

  return '#'
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
