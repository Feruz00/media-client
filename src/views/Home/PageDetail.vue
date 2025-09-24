<template>
  <MediaPage :recommendation="true" />
</template>

<script setup>
import { watchEffect } from 'vue'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import MediaPage from '@/features/MediaPage.vue'

const route = useRoute()
const currentId = ref(route.params.courseId)
watchEffect(() => {
  currentId.value = route.params.courseId // Update ID
})
</script>
