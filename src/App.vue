<template>
  <div class="flex flex-col h-screen">
    <a-config-provider :theme="themeConfig" :key="appKey">
      <Topbar @toggle-sidebar="toggleSidebar" @toggle-dark="toggleDark" />

      <div class="flex flex-row flex-1 overflow-hidden">
        <template v-if="!$route?.params?.mediaId">
          <Aside v-if="!isSidebarOpen" />
        </template>

        <FixedAside :isSidebarOpen="isSidebarOpen" @close-sidebar="closeSidebar" />
        <MainContent />
      </div>
    </a-config-provider>
    <VueQueryDevtools />
  </div>
</template>

<script setup>
import { ref, onMounted, watch, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import Topbar from './components/Topbar.vue'
import Aside from './components/Aside.vue'
import FixedAside from './components/FixedAside.vue'
import MainContent from './components/MainContent.vue'
import { VueQueryDevtools } from '@tanstack/vue-query-devtools'
import { useDark, useToggle } from '@vueuse/core'
import { theme } from 'ant-design-vue'

const isDark = useDark()
const toggleDark = useToggle(isDark)
const isSidebarOpen = ref(false)
const route = useRoute()
const appKey = ref(0)

// Use shallowRef to force full reactivity
const themeConfig = shallowRef({
  algorithm: isDark.value ? theme.darkAlgorithm : theme.defaultAlgorithm,
})

watch(isDark, () => {
  appKey.value++
})
// Watch for theme changes and update config
watch(isDark, (val) => {
  themeConfig.value = {
    algorithm: val ? theme.darkAlgorithm : theme.defaultAlgorithm,
  }
})

// Sidebar toggle
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
const closeSidebar = () => {
  isSidebarOpen.value = false
}
watch(
  () => route.params?.mediaId,
  () => {
    isSidebarOpen.value = false
  },
)
onMounted(() => {
  if (route.params.mediaId) {
    isSidebarOpen.value = false
  }
})
</script>
