import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type { GameState } from '@/types/room'

export const useRoomGameStore = defineStore('roomGame', () => {
  /** Replaces the saved game in a room and in the tutorial. Null everywhere else. */
  const game = ref<GameState | null>(null)
  return { game }
})

/** Part of the current game, which is the one saved in this browser unless another replaces it. */
export function useGameState<K extends keyof GameState>(
  key: K,
  storageKey: string,
  createDefault: () => GameState[K],
) {
  const roomGame = useRoomGameStore()
  const local = useLocalStorage<GameState[K]>(storageKey, createDefault, { mergeDefaults: true })
  return computed<GameState[K]>({
    get: () => (roomGame.game ? roomGame.game[key] : local.value),
    set: (value) => {
      if (roomGame.game) roomGame.game[key] = value
      else local.value = value
    },
  })
}
