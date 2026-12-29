import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

import type { Placement, PlayerId, Position, Selection } from '@/types/game'
import { PLAYER_IDS } from '@/types/game'
import { rollDice } from '@/utils/dice'
import {
  countOutfield,
  createMatch,
  getTeamPositions,
  isGoalkeeperCard,
  isTeamReady,
  pickRandom,
} from '@/utils/formation'
import { OUTFIELD_SIZE } from '@/utils/table'

import { useCardStore } from './cards'
import { useGameState } from './roomGame'

export const useMatchStore = defineStore('match', () => {
  const cardStore = useCardStore()
  const match = useGameState('match', 'blaze:match:v1', createMatch)
  const selection = ref<Selection | null>(null)

  const selectedPlacement = computed(() => {
    const current = selection.value
    if (!current || current.type === 'library') return undefined
    return match.value.placements.find((p) => p.id === current.placementId)
  })

  const areTeamsReady = computed(() => PLAYER_IDS.every((player) => isTeamReady(getTeam(player))))

  // Cards can be deleted or replaced while they are on the table.
  watch(
    () => cardStore.cardsById,
    (cardsById) => {
      const { placements } = match.value
      if (placements.every((p) => cardsById.has(p.cardId))) return
      match.value.placements = placements.filter((p) => cardsById.has(p.cardId))
      match.value.phase = 'setup'
      selection.value = null
    },
    { immediate: true, flush: 'sync' },
  )

  function getPlacementAt({ player, bar, slot }: Position): Placement | undefined {
    return getTeam(player).find((p) => p.bar === bar && p.slot === slot)
  }

  function getTeam(player: PlayerId): Placement[] {
    return match.value.placements.filter((p) => p.player === player)
  }

  function canDropAt(target: Position): boolean {
    const current = selection.value
    if (!current || current.type === 'inspect') return false

    const occupant = getPlacementAt(target)
    const hasRoom = target.bar === 'goal' || countOutfield(getTeam(target.player)) < OUTFIELD_SIZE
    if (current.type === 'library') {
      return match.value.phase === 'setup' && (occupant !== undefined || hasRoom)
    }

    const moving = selectedPlacement.value
    if (!moving || moving.player !== target.player || moving.id === occupant?.id) return false
    if (occupant || moving.bar !== 'goal') return true
    // The goalkeeper is mandatory, so during play it can only be swapped.
    return match.value.phase === 'setup' && hasRoom
  }

  function dropAt(target: Position) {
    const current = selection.value
    if (!current || !canDropAt(target)) return

    const { player, bar, slot } = target
    const occupant = getPlacementAt(target)
    if (current.type === 'library') {
      if (occupant) occupant.cardId = current.cardId
      else addPlacement({ player, bar, slot }, current.cardId)
    } else if (selectedPlacement.value) {
      const moving = selectedPlacement.value
      if (occupant) Object.assign(occupant, { bar: moving.bar, slot: moving.slot })
      Object.assign(moving, { bar, slot })
    }
    selection.value = null
  }

  function addPlacement(position: Position, cardId: string) {
    match.value.placements.push({
      ...position,
      id: crypto.randomUUID(),
      cardId,
      isActivated: false,
    })
  }

  function canRemove(placement: Placement): boolean {
    return match.value.phase === 'setup' || placement.bar !== 'goal'
  }

  function removePlacement(id: string) {
    match.value.placements = match.value.placements.filter((p) => p.id !== id)
    selection.value = null
  }

  function clearTeam(player: PlayerId) {
    match.value.placements = match.value.placements.filter((p) => p.player !== player)
    selection.value = null
  }

  function fillTeam(player: PlayerId) {
    const { cards } = cardStore
    if (cards.length === 0) return

    const free = getTeamPositions(player).filter((position) => !getPlacementAt(position))
    const goal = free.filter((p) => p.bar === 'goal')
    const outfield = pickRandom(
      free.filter((p) => p.bar !== 'goal'),
      OUTFIELD_SIZE - countOutfield(getTeam(player)),
    )

    const goalkeeperCards = cards.filter(isGoalkeeperCard)
    const outfieldCards = cards.filter((card) => !isGoalkeeperCard(card))
    for (const position of [...goal, ...outfield]) {
      const suitable = position.bar === 'goal' ? goalkeeperCards : outfieldCards
      const [card] = pickRandom(suitable.length > 0 ? suitable : cards, 1)
      if (card) addPlacement(position, card.id)
    }
    selection.value = null
  }

  function startPlay() {
    if (!areTeamsReady.value) return
    match.value.phase = 'play'
    match.value.turn ||= 1
    selection.value = null
  }

  function editTeams() {
    match.value.phase = 'setup'
    selection.value = null
  }

  function resetActivations() {
    for (const placement of match.value.placements) placement.isActivated = false
  }

  function endTurn() {
    match.value.activePlayer = match.value.activePlayer === 'red' ? 'blue' : 'red'
    match.value.turn++
    match.value.roll = []
    resetActivations()
    selection.value = null
  }

  function resetMatch() {
    const { placements, dice, rollCount } = match.value
    match.value = { ...createMatch(), placements, dice, rollCount }
    resetActivations()
    selection.value = null
  }

  function roll() {
    match.value.roll = rollDice(match.value.dice)
    match.value.rollCount++
  }

  function changeScore(player: PlayerId, delta: number) {
    match.value.score[player] = Math.max(0, match.value.score[player] + delta)
  }

  function toggleActivated(id: string) {
    const placement = match.value.placements.find((p) => p.id === id)
    if (placement) placement.isActivated = !placement.isActivated
  }

  return {
    match,
    selection,
    selectedPlacement,
    areTeamsReady,
    getPlacementAt,
    getTeam,
    canDropAt,
    dropAt,
    canRemove,
    removePlacement,
    clearTeam,
    fillTeam,
    startPlay,
    editTeams,
    endTurn,
    resetMatch,
    roll,
    changeScore,
    toggleActivated,
  }
})
