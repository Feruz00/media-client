<template>
  <div
    v-if="isSidebarOpen"
    class="fixed inset-0 z-50 bg-black/60 dark:bg-black/60 bg-opacity-60 transition-opacity duration-300"
    @click.self="closeSidebar"
  >
    <!-- Close Button -->
    <button
      class="absolute top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white cursor-pointer p-1 shadow-md w-10 h-10 rounded-full flex items-center justify-center"
      @click="closeSidebar"
    >
      <CloseOutlined class="text-lg" />
    </button>
    <!-- Sidebar -->
    <div
      class="fixed top-0 left-0 h-full w-64 bg-gray-800 dark:bg-nft-black-3 text-white shadow-lg border-r border-gray-600 transform transition-transform duration-300"
      :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <router-link to="/">
        <div class="text-xl font-bold text-gray-780 dark:text-white mt-10 ml-3 md:ml-5">
          Media Ulgam
        </div>
      </router-link>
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
          class="flex items-center gap-3 py-2 px-3 hover:bg-gray-300 dark:hover:bg-gray-700 transition"
        >
          <span v-if="!isCollapsed" class="text-sm font-medium">{{ category.title }}</span>
        </RouterLink>
      </div>

      <!-- Divider -->
      <div class="border-t border-gray-400 dark:border-gray-600 my-3"></div>

      <!-- Education Section -->
      <nav class="flex flex-col space-y-1">
        <h3
          v-if="!isCollapsed"
          class="text-xs uppercase text-gray-500 dark:text-gray-400 px-3 mb-2"
        >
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
        <h3
          v-if="!isCollapsed"
          class="text-xs uppercase text-gray-500 dark:text-gray-400 px-3 mb-2"
        >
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
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'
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
  CloseOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue'
// Props

import useAuthStore from '@/stores/auth'
import { useGetCategories } from '@/views/Categories/useCategory'
const auth = useAuthStore()
const props = defineProps({
  isSidebarOpen: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['close-sidebar'])
const closeSidebar = () => {
  emit('close-sidebar')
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
  // { label: 'Kitaphana', path: '/library', icon: BookOutlined },

  { label: 'Habarlaşmak', path: { name: 'feedback' }, icon: SettingOutlined },
]

const otherMenu = [
  // { label: 'Düzgünnamalar', path: '/rules', icon: FileTextOutlined },

  { label: 'Sazlamalar', path: { name: 'settings' }, icon: SettingOutlined },
  // habarlashmak
]
</script>

<style scoped>
/* Vue transition for smooth sidebar animation */
.sidebar-enter-active,
.sidebar-leave-active {
  transition: transform 0.3s ease-in-out;
}
.sidebar-enter-from {
  transform: translateX(-100%);
}
.sidebar-enter-to {
  transform: translateX(0);
}
.sidebar-leave-from {
  transform: translateX(0);
}
.sidebar-leave-to {
  transform: translateX(-100%);
}
</style>
