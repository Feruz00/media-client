<template>
  <div class="w-full mb-20 mt-5 mx-4">
    <!-- Error Handling -->
    <ErrorPage v-if="iserror" :error="error || errorDepartments" />

    <!-- Teachers by Department -->
    <div v-else>
      <div
        v-for="department in departments?.data?.filter((row) => teachers[row.id]?.length)"
        :key="department.id"
        class="mb-10"
      >
        <!-- Department Title -->
        <div class="flex items-center gap-3 px-4 mb-4">
          <div class="w-1.5 h-6 bg-blue-500 rounded"></div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ department.name }}
          </h2>
        </div>

        <!-- Loading Skeleton -->
        <div
          v-if="isloading"
          class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 px-4"
        >
          <div v-for="n in 5" :key="n" class="animate-pulse">
            <div class="bg-gray-200 dark:bg-gray-600 h-36 rounded-lg mb-3"></div>
            <div class="bg-gray-200 dark:bg-gray-600 h-5 w-3/4 mb-1 rounded"></div>
            <div class="bg-gray-200 dark:bg-gray-600 h-5 w-1/2 rounded"></div>
          </div>
        </div>

        <!-- Teacher Cards -->
        <div
          v-if="isSuccess && isSuccessDepartments && Object.values(teachers).length > 0"
          class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 px-4"
        >
          <router-link
            v-for="teach in teachers[department.id]"
            :key="teach.id"
            :to="{ name: 'teachers-item', params: { teacherId: teach.id } }"
            class="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition transform hover:-translate-y-1 hover:scale-[1.02] flex flex-col"
          >
            <!-- Image -->
            <div class="w-full h-36 bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
              <BlurredImage
                :path="teach.image?.path"
                :smallPath="teach.image?.small_path"
                class="object-cover w-full h-full"
              />
            </div>

            <!-- Info -->
            <div class="p-3">
              <h3 class="text-base font-semibold text-gray-900 dark:text-white truncate">
                {{ teach.fullName }}
              </h3>
              <p class="text-sm text-gray-600 dark:text-gray-300 truncate">
                {{ teach.jobName }}
              </p>
            </div>
          </router-link>
        </div>

        <!-- No Teachers Found -->
        <div v-else class="px-4 py-8 text-center text-gray-500 dark:text-gray-400 italic">
          No teachers found for this department.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useQuery } from '@tanstack/vue-query'
import { getDepartments, getTeachers } from './teacherApi'
import ErrorPage from '../Others/ErrorPage.vue'
import BlurredImage from '@/components/BlurredImage.vue'
import { computed, onMounted, ref, watch } from 'vue'

const teachers = ref({})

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

const { isLoading, isError, error, data, isSuccess } = useQuery({
  queryKey: ['teachers'],
  queryFn: () => getTeachers({ sort: 'fullName', order: 'asc' }),
  enabled: isSuccessDepartments,
})

const isloading = computed(() => isLoading.value || isLoadingDepartments.value)
const iserror = computed(() => isError.value || isErrorDepartments.value)

const reload = () => {
  if (data.value) {
    const result = []

    data.value.data.forEach((teach) => {
      const { departmentId } = teach
      const index = result.findIndex((row) => row.id === departmentId)
      if (index === -1) {
        result.push({ id: departmentId, teachers: [teach] })
      } else {
        result[index].teachers.push(teach)
      }
    })

    teachers.value = {}
    result.forEach((row) => {
      teachers.value[row.id] = row.teachers
    })
  }
}

watch(data, reload)
onMounted(() => reload())
</script>
