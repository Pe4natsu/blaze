import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import type { BarId, PlayerId, Position } from '@/types/game'

import { useCardStore } from '../cards'
import { useMatchStore } from '../match'

const CARD_A = 'sample-wall'
const CARD_B = 'sample-striker'

function at(player: PlayerId, bar: BarId, slot = 0): Position {
  return { player, bar, slot }
}

function place(position: Position, cardId = CARD_A) {
  const matchStore = useMatchStore()
  matchStore.selection = { type: 'library', cardId }
  matchStore.dropAt(position)
}

function move(from: Position, to: Position) {
  const matchStore = useMatchStore()
  const placementId = matchStore.getPlacementAt(from)!.id
  matchStore.selection = { type: 'move', placementId }
  matchStore.dropAt(to)
}

function startWithFullTeams() {
  const matchStore = useMatchStore()
  matchStore.fillTeam('red')
  matchStore.fillTeam('blue')
  matchStore.startPlay()
  return matchStore
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('placing teams', () => {
  it('accepts all 10 outfield players on one bar but not an 11th', () => {
    const matchStore = useMatchStore()
    for (let slot = 0; slot < 10; slot++) place(at('red', 'attack', slot))
    place(at('red', 'defense'))

    expect(matchStore.getTeam('red')).toHaveLength(10)
    expect(matchStore.getPlacementAt(at('red', 'defense'))).toBeUndefined()

    place(at('red', 'goal'))
    expect(matchStore.getTeam('red')).toHaveLength(11)
  })

  it('swaps cards of the same team and never moves a card to the other team', () => {
    const matchStore = useMatchStore()
    place(at('red', 'goal'), CARD_A)
    place(at('red', 'attack'), CARD_B)

    move(at('red', 'goal'), at('red', 'attack'))
    expect(matchStore.getPlacementAt(at('red', 'goal'))?.cardId).toBe(CARD_B)
    expect(matchStore.getPlacementAt(at('red', 'attack'))?.cardId).toBe(CARD_A)

    move(at('red', 'goal'), at('blue', 'goal'))
    expect(matchStore.getTeam('blue')).toHaveLength(0)
  })

  it('starts only when both teams have 11 cards', () => {
    const matchStore = useMatchStore()
    matchStore.fillTeam('red')
    matchStore.startPlay()
    expect(matchStore.match.phase).toBe('setup')

    matchStore.fillTeam('blue')
    matchStore.startPlay()
    expect(matchStore.match.phase).toBe('play')
  })

  it('fills around the cards already placed', () => {
    const matchStore = useMatchStore()
    place(at('red', 'midfield', 4), CARD_B)
    matchStore.fillTeam('red')

    const spots = matchStore.getTeam('red').map((p) => `${p.bar}-${p.slot}`)
    expect(new Set(spots).size).toBe(11)
    expect(spots).toContain('goal-0')
    expect(matchStore.getPlacementAt(at('red', 'midfield', 4))?.cardId).toBe(CARD_B)
  })

  it('fills the goal with the goalkeeper card and never uses it elsewhere', () => {
    const matchStore = useMatchStore()
    for (let attempt = 0; attempt < 20; attempt++) {
      matchStore.clearTeam('red')
      matchStore.fillTeam('red')
      const keepers = matchStore.getTeam('red').filter((p) => p.cardId === CARD_A)
      expect(keepers.map((p) => p.bar)).toEqual(['goal'])
    }
  })

  it('still fills the goal when there is no goalkeeper card', () => {
    const matchStore = useMatchStore()
    useCardStore().deleteCard(CARD_A)
    matchStore.fillTeam('red')
    expect(matchStore.getPlacementAt(at('red', 'goal'))).toBeDefined()
  })
})

describe('playing', () => {
  it('keeps a goalkeeper on the table', () => {
    const matchStore = startWithFullTeams()
    const keeper = matchStore.getPlacementAt(at('red', 'goal'))!
    const outfield = matchStore.getTeam('red').find((p) => p.bar !== 'goal')!
    matchStore.removePlacement(outfield.id)

    matchStore.selection = { type: 'move', placementId: keeper.id }
    expect(matchStore.canRemove(keeper)).toBe(false)
    expect(matchStore.canDropAt(at(outfield.player, outfield.bar, outfield.slot))).toBe(false)
  })

  it('ends the turn by passing play and clearing dice and activations', () => {
    const matchStore = startWithFullTeams()
    matchStore.roll()
    matchStore.toggleActivated(matchStore.getTeam('red')[0]!.id)
    matchStore.endTurn()

    expect(matchStore.match).toMatchObject({ activePlayer: 'blue', turn: 2, roll: [] })
    expect(matchStore.match.placements.some((p) => p.isActivated)).toBe(false)
  })

  it('returns to setup when a card on the table is deleted', () => {
    const matchStore = startWithFullTeams()
    const { cardId } = matchStore.getTeam('red')[0]!
    useCardStore().deleteCard(cardId)

    expect(matchStore.match.phase).toBe('setup')
    expect(matchStore.match.placements.some((p) => p.cardId === cardId)).toBe(false)
  })
})
