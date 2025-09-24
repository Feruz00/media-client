import { useQuery } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { getTeacher, getTeachers } from './teacherApi'

const toast = useToast()

const useGetTeacher = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['teacher', id],
    queryFn: () => getTeacher(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetTeachers = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['teachers', keys],
    queryFn: () => getTeachers(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

export { useGetTeacher, useGetTeachers }
