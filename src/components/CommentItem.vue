<template>
  <div ref="commentRef" :class="['py-3 relative group', { 'border-b': !isLastComment }]">
    <div class="flex items-start space-x-3 w-full">
      <!-- User Avatar -->
      <div
        class="w-8 h-8 text-white rounded-full overflow-hidden bg-gray-800 dark:bg-gray-900 flex items-center justify-center"
      >
        <BlurredImage
          v-if="comment.user?.image"
          :path="comment.user.image.path"
          :small-path="comment.user.image.small_path"
        />
        <UserOutlined v-else class="text-lg" />
      </div>

      <div class="flex-1">
        <p class="text-sm font-semibold text-gray-900 dark:text-white">
          {{ comment.user?.fullName || 'Unknown' }}
        </p>
        <p class="text-xs text-gray-600 dark:text-gray-400">
          {{ formatTimeAgo(comment.createdAt) }}
        </p>
        <p class="mt-1 text-gray-800 dark:text-white">{{ comment.text }}</p>

        <div class="absolute right-2 top-2 flex flex-row gap-2" v-if="isLoggedIn">
          <button
            v-if="props.answer"
            @click="toggleReplyInput"
            class="text-blue-600 text-sm cursor-pointer"
          >
            Reply
          </button>
          <div
            v-if="comment.user?.id === user.id"
            @click="deleteFn"
            class="text-red-600 text-sm cursor-pointer"
          >
            Delete
          </div>
        </div>

        <div
          v-if="showReplyInput && isLoggedIn"
          class="mt-3 bg-gray-100 dark:bg-gray-800 px-3 py-0.5 rounded-md"
        >
          <div class="flex flex-row gap-5">
            <input
              v-model="replyText"
              @keyup.enter="postReply"
              placeholder="Write your reply..."
              class="flex-1 px-1 py-1 border-b border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white focus:border-blue-500 outline-none"
            />
            <div class="flex items-end gap-2">
              <div
                @click="postReply"
                class="bg-blue-600 cursor-pointer text-white px-6 rounded py-0.5 hover:bg-blue-700"
              >
                Send
              </div>
            </div>
          </div>
        </div>

        <button
          v-if="comment.replyCount > 0 && (!showReplies || replies.length > 0)"
          @click="toggleReplies"
          class="text-blue-600 text-sm mt-2 cursor-pointer"
        >
          {{ showReplies ? 'Hide' : `View ${comment.replyCount} Replies` }}
        </button>
      </div>
    </div>

    <!-- Replies Section -->
    <div v-if="showReplies" class="ml-12 mt-2">
      <CommentItem
        v-for="(reply, index) in replies"
        :key="reply.id"
        :id="reply.id"
        :comment="reply"
        :answer="false"
        :isLastComment="index === replies.length - 1"
      />
      <div ref="loadMoreRepliesTrigger" v-if="hasMoreReplies"></div>
    </div>

    <!-- Loading Indicator -->
    <div v-if="isLoading || isFetchingReplies" class="ml-12">
      <div
        class="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import { useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/vue-query'
import { getCommentReplies, createComment, deleteComment } from '@/functions/api/commentApi'
import { formatTimeAgo } from '../utils/url'
import BlurredImage from './BlurredImage.vue'
import { UserOutlined } from '@ant-design/icons-vue'
import CommentItem from './CommentItem.vue'
import useAuthStore from '@/stores/auth'

const commentRef = ref(null)
const loadMoreRepliesTrigger = ref(null)
const showReplyInput = ref(false)
const replyText = ref('')
const showReplies = ref(false)

const { isLoggedIn, user } = useAuthStore()
const props = defineProps({
  comment: Object,
  answer: Boolean,
  id: Number,
  isLastComment: Boolean,
})
const queryClient = useQueryClient()

// === Replies Query ===
const fetchReplies = async ({ pageParam = 1 }) => {
  const response = await getCommentReplies(props.comment.id, {
    page: pageParam,
    limit: 5,
  })
  return response
}

const {
  data: replyPages,
  fetchNextPage: fetchNextReplies,
  hasNextPage: hasMoreReplies,
  isFetching: isFetchingReplies,
  isFetchingNextPage,
  refetch: refetchReplies,
} = useInfiniteQuery({
  queryKey: ['replies', props.comment.id],
  queryFn: fetchReplies,
  getNextPageParam: (lastPage, allPages) => {
    const totalFetched = allPages.reduce((acc, p) => acc + p.data.length, 0)
    return totalFetched < lastPage.count ? allPages.length + 1 : undefined
  },
  enabled: false, // fetch only when needed
})

// Flatten replies
const replies = computed(() => replyPages.value?.pages.flatMap((page) => page.data) || [])

// Watcher for IntersectionObserver
watchEffect(() => {
  if (!loadMoreRepliesTrigger.value || !hasMoreReplies.value) return

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      fetchNextReplies()
    }
  })

  observer.observe(loadMoreRepliesTrigger.value)
  return () => observer.disconnect()
})

// Post reply mutation
const { mutate: postCommentMutation } = useMutation({
  mutationFn: (data) => createComment(data),
})

const postReply = () => {
  if (!replyText.value.trim()) return
  postCommentMutation(
    {
      mediaId: props.comment.mediaId,
      text: replyText.value,
      parentId: props.comment.id,
    },
    {
      onSuccess: (newReply) => {
        replyText.value = ''
        showReplyInput.value = false
        showReplies.value = true

        // Add reply to cache manually
        queryClient.setQueryData(['replies', props.comment.id], (oldData) => {
          if (!oldData)
            return {
              pages: [{ data: [newReply], count: 1 }],
              pageParams: [undefined],
            }
          return {
            ...oldData,
            pages: [
              { ...oldData.pages[0], data: [newReply, ...oldData.pages[0].data] },
              ...oldData.pages.slice(1),
            ],
          }
        })

        // Optionally invalidate main comment list
        queryClient.invalidateQueries(['comments'])
      },
    },
  )
}

const deleteFn = async () => {
  try {
    await deleteComment(props.id)

    if (!props.answer && props.comment.parentId) {
      // Reply deletion
      queryClient.setQueryData(['replies', props.comment.parentId], (oldData) => {
        if (!oldData) return oldData
        const updatedPages = oldData.pages.map((page) => ({
          ...page,
          data: page.data.filter((reply) => reply.id !== props.id),
        }))

        const totalReplies = updatedPages.reduce((acc, page) => acc + page.data.length, 0)

        // ⛔ Auto-hide if no replies left
        if (totalReplies === 0) showReplies.value = false

        return {
          ...oldData,
          pages: updatedPages,
        }
      })
    } else {
      // Top-level comment
      queryClient.invalidateQueries(['comments'])
    }
  } catch (err) {
    console.error('Failed to delete comment:', err)
  }
}

// Toggle reply input
const toggleReplyInput = () => {
  showReplyInput.value = !showReplyInput.value
}

// Toggle replies loading
const toggleReplies = async () => {
  showReplies.value = !showReplies.value
  if (showReplies.value) {
    await refetchReplies()
  }
}

// Click outside to close reply input
const handleClickOutside = (event) => {
  if (commentRef.value && !commentRef.value.contains(event.target)) {
    showReplyInput.value = false
  }
}

onMounted(() => {
  window.addEventListener('click', handleClickOutside)
})
onBeforeUnmount(() => {
  window.removeEventListener('click', handleClickOutside)
})
</script>
