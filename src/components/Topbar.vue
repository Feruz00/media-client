<template>
  <header
    class="h-12 select-none bg-white dark:bg-gray-900 flex items-center px-4 shadow-md fixed top-0 w-full z-20 transition-all shadow-gray-300 dark:shadow-gray-600"
  >
    <!-- Menu Icon (Mobile) -->
    <MenuOutlined
      v-if="isMobile || $route.params.mediaId"
      class="text-lg cursor-pointer mr-2"
      :style="{ color: isDarkMode ? 'white' : '' }"
      @click="$emit('toggle-sidebar')"
    />

    <!-- Logo -->
    <router-link
      to="/"
      class="text-base font-semibold text-gray-800 dark:text-white mr-auto md:ml-3"
    >
      Media Ulgam
    </router-link>

    <!-- Search Box (Center on md+) -->
    <div class="hidden md:flex w-full max-w-lg mx-auto">
      <div class="relative w-full">
        <input
          v-model="searchQuery"
          @keyup.enter="search"
          type="text"
          placeholder="Gözleg..."
          class="w-full py-1 pl-4 pr-12 text-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-full border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          @click="search"
          class="absolute top-0 right-0 h-full -translate-0.5 px-4 text-gray-500 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white"
        >
          <SearchOutlined />
        </button>
      </div>
    </div>

    <!-- Right Section: Avatar / Login / Dark Toggle -->
    <div class="flex items-center gap-3 ml-auto">
      <!-- If Logged In: Avatar Dropdown -->
      <Dropdown v-if="auth.isLoggedIn">
        <template #button>
          <div class="w-9 h-9 rounded-full overflow-hidden cursor-pointer mt-1 transition-all">
            <BlurredImage
              v-if="auth.user.image"
              :path="auth.user.image.path"
              :smallPath="auth.user.image.small_path"
              class="w-full h-full object-cover"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-lg font-medium"
            >
              <UserOutlined />
            </div>
          </div>
        </template>
        <template #menu>
          <ul
            class="w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden text-sm font-medium"
          >
            <li
              v-if="['superadmin', 'admin'].includes(auth.user.role)"
              class="flex items-center px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white cursor-pointer transition-colors"
            >
              <DoubleRightOutlined class="mr-3 text-blue-500" />
              <a href="/admin" class="text-gray-700 dark:text-gray-200">Admin Panel</a>
            </li>
            <li class="border-t border-gray-200 dark:border-gray-700" />
            <li
              @click="logout"
              class="flex items-center px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white cursor-pointer transition-colors"
            >
              <LogoutOutlined class="mr-3" />
              Logout
            </li>
          </ul>
        </template>
      </Dropdown>

      <!-- If Logged Out: Login Icon -->
      <router-link
        v-else
        :to="{ name: 'login' }"
        class="hover:bg-blue-500 bg-blue-600 px-5 py-1 rounded-lg text-white font-semibold text-sm"
      >
        Ulgama gir
      </router-link>

      <!-- Dark Mode Toggle -->
      <DarkModeToggle />
    </div>
  </header>
</template>

<script setup>
import { useDark } from '@vueuse/core'
import { ref, computed, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import {
  SearchOutlined,
  UserOutlined,
  LoginOutlined,
  LogoutOutlined,
  MenuOutlined,
  DoubleRightOutlined,
} from '@ant-design/icons-vue'
import useAuthStore from '@/stores/auth'
import { useLogout } from '@/functions/services/useAuth'

import BlurredImage from './BlurredImage.vue'
import DarkModeToggle from './DarkModeToggle.vue'
import Dropdown from './Dropdown.vue'

const auth = useAuthStore()
const router = useRouter()
const isDarkMode = useDark()
const searchQuery = ref('')

const isMobile = computed(() => window.innerWidth < 768)

const { mutate } = useLogout()

const logout = () => {
  mutate({}, { onSuccess: () => {} })
}

const search = () => {
  if (searchQuery.value.trim()) {
    router.push({ name: 'search', query: { query: searchQuery.value } })
  }
}
</script>
