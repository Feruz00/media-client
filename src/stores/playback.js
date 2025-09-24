// src/stores/playback.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePlaybackStore = defineStore('playback', () => {
  const activeCardId = ref(null)

  const setActiveCard = (id) => {
    activeCardId.value = id
  }

  const clearActiveCard = () => {
    activeCardId.value = null
  }

  return {
    activeCardId,
    setActiveCard,
    clearActiveCard,
  }
})
