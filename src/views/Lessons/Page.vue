<template>
  <div class="w-full mb-20 mt-5 mx-4">
    <ErrorPage v-if="iserror" :error="error || errorDepartments" />
    <div v-if="isloading" class="grid grid-cols-2 gap-4 px-4">
      <div v-for="n in 10" :key="n" class="animate-pulse">
        <div class="bg-gray-200 dark:bg-gray-600 h-36 rounded mb-3"></div>
      </div>
    </div>
    <div v-else>
      <div
        v-for="department in departments?.data?.filter((row) => courses[row.id]?.length)"
        :key="department.id"
        class="mb-10"
      >
        <div class="flex items-center gap-3 px-4 mb-4">
          <div class="w-1.5 h-6 bg-blue-500 rounded"></div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ department.name }}
          </h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <router-link
            v-for="course in courses[department.id]"
            :key="course.id"
            :to="{ name: 'lessons-item', params: { courseId: course.id } }"
            class="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden"
          >
            <div class="p-4">
              <h3 class="font-semibold dark:text-white">{{ course.name }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ course.description }}</p>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useQuery } from '@tanstack/vue-query'
import { getCourses } from './courseApi'
import { getDepartments } from '../Teacher/teacherApi'
import { computed, onMounted, ref, watch } from 'vue'
import ErrorPage from '../Others/ErrorPage.vue'

const courses = ref({})

const {
  isLoading: isLoadingDepartments,
  isError: isErrorDepartments,
  error: errorDepartments,
  data: departments,
  isSuccess: isSuccessDepartments,
} = useQuery({
  queryKey: ['departments'],
  queryFn: () =>
    getDepartments({
      sort: 'facultyId',
      order: 'asc',
    }),
})

const { data, isLoading, isError, error } = useQuery({
  queryKey: ['courses'],
  queryFn: getCourses,
  enabled: isSuccessDepartments,
})
const isloading = computed(() => isLoading.value || isLoadingDepartments.value)
const iserror = computed(() => isError.value || isErrorDepartments.value)

const reload = () => {
  if (data.value) {
    const result = []

    data.value.forEach((teach) => {
      const { departmentId } = teach
      const index = result.findIndex((row) => row.id === departmentId)
      if (index === -1) {
        result.push({ id: departmentId, courses: [teach] })
      } else {
        result[index].courses.push(teach)
      }
    })

    courses.value = {}
    result.forEach((row) => {
      courses.value[row.id] = row.courses
    })
  }
}

watch(data, reload)
onMounted(() => reload())
</script>
