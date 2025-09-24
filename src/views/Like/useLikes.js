import { useMutation } from '@tanstack/vue-query'
import { dislikeMedia, likeMedia } from './likeApi'

const useLike = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => likeMedia(id),
  })
  return { mutate, isPending, isSuccess, isError }
}

const useDislike = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => dislikeMedia(id),
  })
  return { mutate, isPending, isSuccess, isError }
}

export { useDislike, useLike }
