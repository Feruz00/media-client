import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { createComment, deleteComment } from './commentsApi'

const useCreateComment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createComment,
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteComment = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteComment(id),
  })
  return { mutate, isPending, isSuccess, isError }
}

export { useCreateComment, useDeleteComment }
