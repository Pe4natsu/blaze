import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type { GameState } from '@/types/room'

export const useRoomGameStore = defineStore('roomGame', () => {
  /** Null outside a room. */
  const game = ref<GameState | null>(null)
  return { game }
})

/** Part of the game: shared inside a room, and saved in this browser everywhere else. */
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
