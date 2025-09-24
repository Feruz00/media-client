import { useQuery } from '@tanstack/vue-query'
import { getAllCategoryMedias, getAllCourseMedias, getMedia, getShorts } from './mediaApi'

const useGetMedia = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['media', query],
    queryFn: () => getMedia(query.value),
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useGetAllCourseMedia = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['course-medias', query],
    queryFn: () => getAllCourseMedias(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetAllCategoryMedias = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['category-medias', query],
    queryFn: () => getAllCategoryMedias(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetShorts = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['short-medias', query],
    queryFn: () => getShorts(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

export { useGetMedia, useGetAllCourseMedia, useGetAllCategoryMedias, useGetShorts }
