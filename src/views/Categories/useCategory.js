import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { getCategories, getCategory, getSubCategories } from './categoryApi'

const toast = useToast()

const useGetCategory = (id) => {
  const {
    isFetching: isLoading,
    isError,
    isSuccess,
    data: category,
  } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['category', id],
    queryFn: () => getCategory(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, category }
}

const useGetCategories = (queryKey = {}) => {
  const { data, isFetching, isError, isSuccess, refetch } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['categories'],
    queryFn: () => getCategories(queryKey?.value),
  })
  return { data, isFetching, isError, isSuccess, refetch }
}
const useGetSubCategories = (queryKey = {}) => {
  const { data, isFetching, isError, isSuccess, refetch, error } = useQuery({
    queryKey: ['subcategories', queryKey],
    queryFn: () => getSubCategories(queryKey?.value), // ✅ pass the actual queryKey, not query?.value
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  })
  return { data, isFetching, isSuccess, isError, error }
}
export { useGetCategory, useGetCategories, useGetSubCategories }
