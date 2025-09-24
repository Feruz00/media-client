<template>
  <div
    class="w-64 h-full flex max-small:hidden flex-col dark:bg-nft-black-3 text-gray-900 dark:text-white transition-all duration-300 shadow-xl border-r border-r-gray-500"
  >
    <!-- Toggle Button -->
    <button
      @click="toggleSidebar"
      class="p-2 self-end focus:outline-none hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full mx-3 mt-2 transition"
    >
      <RightOutlined v-if="isCollapsed" class="w-5 h-5" />
      <LeftOutlined v-else class="w-5 h-5" />
    </button>
    <div class="flex items-center justify-center h-1/2" v-if="isFetchingCategories">
      <LoadingOutlined class="text-3xl" />
    </div>
    <div
      class="flex items-center flex-col justify-center h-1/2 text-red-600"
      v-if="isErrorCategories"
    >
      <WarningOutlined class="text-3xl" />
      <p class="text-sm">Something wrong went!</p>
    </div>
    <div class="flex flex-col mt-5 space-y-1" v-if="isSuccessCategories">
      <h3 v-if="!isCollapsed" class="text-xs uppercase text-gray-500 dark:text-gray-400 px-3">
        Esasy bölümler
      </h3>
      <RouterLink
        v-for="category in categories.data"
        :key="category.id"
        :to="{ name: 'category-item', params: { categoryId: category.id } }"
        class="flex items-center gap-3 py-2 px-3 rounded transition"
        :class="[
          $route.params.categoryId == category.id
            ? 'bg-gray-200 dark:bg-blue-800 font-semibold'
            : 'hover:bg-gray-300 dark:hover:bg-gray-700',
        ]"
      >
        <span v-if="!isCollapsed" class="text-sm">{{ category.title }}</span>
      </RouterLink>
    </div>

    <!-- Divider -->
    <div class="border-t border-gray-400 dark:border-gray-600 my-3"></div>

    <!-- Education Section -->
    <nav class="flex flex-col space-y-1">
      <h3 v-if="!isCollapsed" class="text-xs uppercase text-gray-500 dark:text-gray-400 px-3 mb-2">
        Bilim we ylym
      </h3>
      <RouterLink
        v-for="item in educationMenu"
        :key="item.label"
        :to="item.path"
        class="flex items-center gap-3 py-2 px-3 transition"
        :class="[
          $route.name == item.path.name
            ? 'bg-gray-200 dark:bg-blue-800 font-semibold'
            : 'hover:bg-gray-300 dark:hover:bg-gray-700',
        ]"
      >
        <span v-if="!isCollapsed" class="text-sm">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <!-- Divider -->
    <div class="border-t border-gray-400 dark:border-gray-600 my-3" v-if="auth.isLoggedIn"></div>

    <!-- Others Section -->
    <nav class="flex flex-col" v-if="auth.isLoggedIn">
      <h3 v-if="!isCollapsed" class="text-xs uppercase text-gray-500 dark:text-gray-400 px-3 mb-2">
        Beýlekiler
      </h3>
      <RouterLink
        v-for="item in otherMenu"
        :key="item.label"
        :to="item.path"
        class="flex items-center gap-3 py-2 px-3 transition"
        :class="[
          $route.name == item.path.name
            ? 'bg-gray-200 dark:bg-blue-800 font-semibold'
            : 'hover:bg-gray-300 dark:hover:bg-gray-700',
        ]"
      >
        <span v-if="!isCollapsed" class="text-sm">{{ item.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import {
  HomeOutlined,
  ReadOutlined,
  UsergroupAddOutlined,
  FolderOutlined,
  VideoCameraOutlined,
  BookOutlined,
  SettingOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  LeftOutlined,
  RightOutlined,
  LoadingOutlined,
  WarningFilled,
  WalletOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue'
import useAuthStore from '@/stores/auth'
import { useGetCategories } from '@/views/Categories/useCategory'
import { useGetTeachers } from '@/views/Teachers/useTeachers'
const auth = useAuthStore()
const isCollapsed = ref(false)

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

const categoryQuery = computed(() => ({
  sort: 'title',
  order: 'asc',
}))
const {
  isSuccess: isSuccessCategories,
  isFetching: isFetchingCategories,
  data: categories,
  isError: isErrorCategories,
} = useGetCategories(categoryQuery)

const isFetching = computed(() => {
  return isFetchingCategories.value
})

const educationMenu = [
  { label: 'Mugallymlar', path: { name: 'teachers' }, icon: UsergroupAddOutlined },
  { label: 'Sapaklar', path: { name: 'lessons' }, icon: ReadOutlined },
  { label: 'Shorts', path: { name: 'shorts' }, icon: AppstoreOutlined },

  { label: 'Habarlaşmak', path: { name: 'feedback' }, icon: SettingOutlined },
  // { label: 'Kitaphana', path: '/library', icon: BookOutlined },
]

const otherMenu = [
  // { label: 'Düzgünnamalar', path: '/rules', icon: FileTextOutlined },

  { label: 'Sazlamalar', path: { name: 'settings' }, icon: SettingOutlined },
  // habarlashmak
]
</script>
