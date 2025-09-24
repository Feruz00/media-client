import { useMutation } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { createFeedback } from './feedbackApi'

const toast = useToast()

const useCreateFeedback = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createFeedback,
    onSuccess: () => {
      toast.success('Siziň habaryňyz üstünlikli ugradyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

export { useCreateFeedback }
