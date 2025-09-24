<template>
  <div
    class="w-full max-w-[1600px] mx-auto px-6 relative group my-4 select-none"
    v-if="isSuccessSubCategories"
  >
    <Swiper
      :modules="[Navigation]"
      :slides-per-view="'auto'"
      :space-between="12"
      ref="swiperRef"
      class="thumbnail-swiper"
      :navigation="{
        nextEl: '.swiper-button-next-subcat',
        prevEl: '.swiper-button-prev-subcat',
      }"
      @swiper="onSwiper"
      :allow-touch-move="false"
    >
      <SwiperSlide v-for="sub in subcategories.data" :key="sub.id" class="!w-auto">
        <div
          @click="() => handleRoute(sub.id)"
          class="px-4 py-2 text-sm font-medium rounded-full transition-all whitespace-nowrap cursor-pointer"
          :class="[
            sub.id == route.query.subcategoryIds
              ? 'bg-blue-500 text-white dark:bg-blue-600'
              : 'bg-gray-200 dark:bg-gray-700 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600',
          ]"
        >
          {{ sub.title }}
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- Custom Navigation Buttons -->
    <div
      class="absolute top-1/2 left-0 z-10 -translate-y-1/2 transform group-hover:opacity-100 opacity-0 transition-opacity duration-300 flex items-center justify-center"
    >
      <div class="swiper-button-prev-subcat flex items-center justify-center dark:text-white">
        <LeftOutlined class="text-xl cursor-pointer" />
      </div>
    </div>
    <div
      class="absolute top-1/2 right-0 z-10 -translate-y-1/2 transform group-hover:opacity-100 opacity-0 transition-opacity duration-300 flex items-center justify-center"
    >
      <div class="swiper-button-next-subcat flex items-center justify-center dark:text-white">
        <RightOutlined class="text-xl cursor-pointer" />
      </div>
    </div>
  </div>
  <SkeletionCards v-if="isLoading" />
  <template v-if="isSuccess">
    <div
      v-if="allMedia.length === 0"
      class="w-full max-w-[1600px] mx-auto px-6 py-16 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400"
    >
      <!-- Ant Design Icon: FolderOpenOutlined -->
      <FolderOpenOutlined class="text-4xl mb-4 text-blue-500" />

      <p class="text-xl font-semibold">No Media Found</p>
      <p class="mt-2 text-base">
        It seems like there are no media items available in this category.
      </p>
    </div>
    <div
      v-else
      class="grid grid-cols-4 max-large:grid-cols-3 max-normal:grid-cols-2 max-small:grid-cols-1 gap-4 px-6 max-w-[1600px] mx-auto select-none mb-20"
    >
      <CategoryCard
        v-for="news in allMedia"
        :key="news.id"
        :id="news.id"
        :title="news.title"
        :description="news.description"
        :watchProgress="news.watchProgress"
        :href="{
          name: 'category-media',
          params: {
            mediaId: news.id,
            categoryId: $route.params.categoryId,
          },
        }"
        :screen="news.file.screen"
        :screenSmall="news.file.screen_small"
        :video="news.file"
        :date="news.createdAt"
        :duration="news.duration"
      />

      <div ref="sentinel" class="h-4"></div>
    </div>
  </template>
  <SkeletionCards v-if="isFetching" :count="8" />
</template>

<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'

import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCategoryMedias } from '../Media/mediaApi'
import { useInfiniteQuery } from '@tanstack/vue-query'
import SkeletionCards from '@/components/Skeletons/SkeletionCards.vue'
import CategoryCard from '@/components/Cards/CategoryCard.vue'
import { useGetSubCategories } from './useCategory'
import 'swiper/css'
import 'swiper/css/navigation'
import { FolderOpenOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons-vue'
const route = useRoute()
const router = useRouter()
const swiperRef = ref(null)

const subcategoryId = ref(route.query.subcategoryIds || '')
const categoryId = computed(() => {
  return route.params.categoryId
})
const subCategoryQuery = computed(() => ({
  categoryId: route.params.categoryId,
  subcategoryIds: subcategoryId.value,
  sort: 'title',
  order: 'asc',
}))

const { isSuccess: isSuccessSubCategories, data: subcategories } =
  useGetSubCategories(subCategoryQuery)

const fetchData = async ({ pageParam = 1 }) => {
  const response = await getCategoryMedias(categoryId.value, {
    page: pageParam,
    sort: 'id',
    order: 'desc',
    limit: 16,
    subcategoryIds: subcategoryId.value ? subcategoryId.value : undefined,
  })
  return response
}

const { data, fetchNextPage, hasNextPage, isSuccess, isFetching, isLoading } = useInfiniteQuery({
  queryKey: ['category', categoryId, subcategoryId, route.query],
  queryFn: fetchData,
  getNextPageParam: (lastPage, pages) => {
    const { count } = lastPage
    const totalFetched = pages.reduce((acc, page) => acc + page.data.length, 0)
    return totalFetched < count ? pages.length + 1 : undefined
  },
})

const allMedia = computed(() => data.value?.pages.flatMap((page) => page.data) || [])
const onSwiper = (swiper) => {
  swiperRef.value = swiper
}
const handleRoute = (id) => {
  subcategoryId.value = id
  router.replace({
    query: {
      ...route.query,
      subcategoryIds: id,
    },
  })
}

const sentinel = ref(null)
const observer = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting && hasNextPage.value) {
      fetchNextPage()
    }
  },
  {
    rootMargin: '0px 0px 0px 0px', // Trigger when 20% of the sentinel is visible
  },
)

onMounted(() => {
  if (sentinel.value) {
    observer.observe(sentinel.value)
  }
})
watchEffect(() => {
  if (sentinel.value) {
    observer.observe(sentinel.value)
  }
})
watch(
  () => categoryId.value,
  () => {
    subcategoryId.value = ''
  },
)

watchEffect(() => {
  if (
    swiperRef.value &&
    swiperRef.value.slideTo &&
    subcategories.value?.data?.length &&
    route.query.subcategoryIds
  ) {
    const rawSubId = Array.isArray(route.query.subcategoryIds)
      ? route.query.subcategoryIds[0]
      : route.query.subcategoryIds

    const selectedId = Number(rawSubId)

    const index = subcategories.value.data.findIndex((s) => s.id === selectedId)
    if (index !== -1) {
      swiperRef.value.slideTo(index, 0, false) // 👈 instant, no animation
    }
  }
})

onBeforeUnmount(() => {
  if (sentinel.value) {
    observer.unobserve(sentinel.value)
  }
})
</script>
