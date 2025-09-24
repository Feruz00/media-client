<template>
  <div ref="commentRef" :class="['py-3 relative group', { 'border-b': !isLastComment }]">
    <div class="flex items-start space-x-3 w-full">
      <div
        class="w-8 h-8 text-white rounded-full overflow-hidden bg-gray-800 dark:bg-gray-900 flex items-center justify-center"
      >
        <BlurredImage
          v-if="comment.user.file"
          :path="comment.user.file.path"
          :small-path="comment.user.file.small_path"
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
        <p class="mt-1 text-gray-800 dark:text-white">
          {{ comment.text }}
        </p>

        <div class="absolute right-2 top-2 flex flex-row gap-2" v-if="auth.isLoggedIn">
          <button
            @click="toggleReplyInput"
            v-if="props.answer"
            class="text-blue-600 text-sm cursor-pointer"
          >
            Reply
          </button>
          <div
            @click="deleteFn"
            class="text-red-600 text-sm cursor-pointer"
            v-if="comment.user?.id === auth.user.id"
          >
            Delete
          </div>
        </div>

        <div
          v-if="showReplyInput && auth.isLoggedIn"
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
          v-if="comment.replyCount > 0"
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
        :id="comment.id"
        :comment="reply"
        :answer="false"
        :isLastComment="index === replies.length - 1"
      />
      <div ref="loadMoreRepliesTrigger" v-if="hasMoreReplies"></div>
    </div>
    <div v-if="isLoading" class="ml-12">
      <div
        class="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { formatTimeAgo } from '@/utils/url'
import { UserOutlined } from '@ant-design/icons-vue'

import useAuthStore from '@/stores/auth'
import { useCreateComment, useDeleteComment } from './useComments'
import { getCommentReplies } from './commentsApi'
import BlurredImage from '@/components/BlurredImage.vue'

const commentRef = ref(null)
const auth = useAuthStore()

const props = defineProps({
  comment: Object,
  answer: Boolean,
  id: Number,
  isLastComment: Boolean,
})
const queryClient = useQueryClient()

const showReplies = ref(false)
const replies = ref([])
const hasMoreReplies = ref(false)
const currentPage = ref(1)
const loadMoreRepliesTrigger = ref(null)
const showReplyInput = ref(false)
const replyText = ref('')
const isLoading = ref(false)

const { isPending: isPendingDelete, mutate } = useDeleteComment()

const deleteFn = () => {
  mutate(props.id, {
    onSuccess: () => {
      queryClient.invalidateQueries(['comments'])
    },
  })
}

const fetchReplies = async () => {
  isLoading.value = true
  try {
    const { data, count } = await getCommentReplies(props.comment.id, {
      page: currentPage.value,
      limit: 5,
    })
    replies.value.push(...data)
    hasMoreReplies.value = replies.value.length < count
  } catch (error) {
    console.error('Failed to load replies:', error)
  } finally {
    isLoading.value = false
  }
}

watchEffect(() => {
  if (!loadMoreRepliesTrigger.value || !hasMoreReplies.value) return

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        currentPage.value++
        fetchReplies()
      }
    },
    { threshold: 1 },
  )

  observer.observe(loadMoreRepliesTrigger.value)

  return () => observer.disconnect() // ✅ Cleanup observer when component unmounts
})

const toggleReplyInput = () => {
  showReplyInput.value = !showReplyInput.value
}

const { mutate: postCommentMutation } = useCreateComment()

const postReply = () => {
  if (!replyText.value.trim()) return
  isLoading.value = true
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
        replies.value.unshift(newReply)
        showReplies.value = true
        queryClient.invalidateQueries(['comments'])
      },
    },
  )
  isLoading.value = false
}

const handleClickOutside = (event) => {
  if (commentRef.value && !commentRef.value.contains(event.target)) {
    showReplyInput.value = false
  }
}

const toggleReplies = async () => {
  showReplies.value = !showReplies.value
  if (showReplies.value) {
    replies.value = []
    currentPage.value = 1
    await fetchReplies()
  }
}

onMounted(() => {
  window.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', handleClickOutside)
})
</script>
