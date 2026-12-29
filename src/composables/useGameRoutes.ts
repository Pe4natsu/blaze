import { computed } from 'vue'
import { useRoute } from 'vue-router'

/** Links to the pages of the current game. There is no match to go to outside a game. */
export function useGameRoutes() {
  const route = useRoute()
  return computed(() => {
    const { roomId } = route.params
    if (roomId) {
      return {
        match: { name: 'room-match', params: { roomId } },
        cards: { name: 'room-cards', params: { roomId } },
      }
    }
    const isLocalGame = route.name === 'match' || route.name === 'match-cards'
    if (isLocalGame) return { match: { name: 'match' }, cards: { name: 'match-cards' } }
    return { cards: { name: 'cards' } }
  })
}
