import { useQuery } from '@tanstack/vue-query'
import { getDepartments, getJobs, getUser } from '../api/instuteApi'

const useGetJobs = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['jobs', keys],
    queryFn: () => getJobs(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useGetDepartments = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['deparments', keys],
    queryFn: () => getDepartments(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}
const useGetUser = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['user', id],
    queryFn: () => getUser(id?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

export { useGetDepartments, useGetJobs, useGetUser }
