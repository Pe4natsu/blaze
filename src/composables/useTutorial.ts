import { useEventListener } from '@vueuse/core'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'

import { TUTORIAL_STEPS } from '@/content/tutorial'
import { useLogStore } from '@/stores/log'
import { useMatchStore } from '@/stores/match'
import { useRoomGameStore } from '@/stores/roomGame'
import { PLAYER_IDS } from '@/types/game'
import type { GameState } from '@/types/room'
import { createMatch } from '@/utils/formation'
import { SAMPLE_CARDS } from '@/utils/sampleCards'

/** Runs the tutorial in a practice game, which replaces the saved one while mounted. */
export function useTutorial() {
  const route = useRoute()
  const roomGame = useRoomGameStore()
  const matchStore = useMatchStore()
  // Created now, so actions are logged from the first step.
  useLogStore()

  const index = ref(0)
  const isDone = ref(false)
  const start = shallowRef<GameState>()

  const step = computed(() => TUTORIAL_STEPS[index.value])
  const isOnPage = computed(() => route.name === `tutorial-${step.value?.page}`)
  /** Leads to the right page first, then to what the step is about. */
  const target = computed(() => {
    const { game } = roomGame
    if (!step.value || isDone.value || !game || !start.value) return undefined
    if (isOnPage.value) {
      const { target: current } = step.value
      if (typeof current === 'string') return current
      return current({ game, start: start.value, selection: matchStore.selection })
    }
    return `nav a[href$="${step.value.page === 'cards' ? '/tutorial/cards' : '/tutorial'}"]`
  })

  function restart() {
    matchStore.selection = null
    roomGame.game = { match: createMatch(), cards: structuredClone(SAMPLE_CARDS), log: [] }
    begin(0)
  }

  function begin(nextIndex: number) {
    index.value = nextIndex
    prepareTable()
    start.value = JSON.parse(JSON.stringify(roomGame.game))
    isDone.value = false
    check()
  }

  function prepareTable() {
    const needs = step.value?.needs
    if (needs === 'card' && matchStore.match.placements.length === 0) matchStore.fillTeam('red')
    if (needs !== 'teams' && needs !== 'match') return
    if (!matchStore.areTeamsReady) PLAYER_IDS.forEach(matchStore.fillTeam)
    if (needs === 'match' && matchStore.match.phase === 'setup') matchStore.startPlay()
  }

  function check() {
    if (!roomGame.game || !start.value) return
    if (step.value?.isDone?.(roomGame.game, start.value)) isDone.value = true
  }

  restart()
  watch(() => roomGame.game, check, { deep: true })
  useEventListener(document, 'click', ({ target: clicked }) => {
    if (!target.value || step.value?.isDone || !isOnPage.value) return
    if (clicked instanceof Element && clicked.closest(target.value)) isDone.value = true
  })
  onBeforeUnmount(() => {
    matchStore.selection = null
    roomGame.game = null
  })

  return { index, step, isDone, isOnPage, target, restart, next: () => begin(index.value + 1) }
}
