import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, it, vi } from 'vitest'

import type { Position } from '@/types/game'

import { useLogStore } from '../log'
import { useMatchStore } from '../match'

const KEEPER = 'sample-wall'
const STRIKER = 'sample-striker'
const ATTACK_1: Position = { player: 'red', bar: 'attack', slot: 0 }
const DEFENSE_2: Position = { player: 'red', bar: 'defense', slot: 1 }

function setup() {
  const logStore = useLogStore()
  return {
    matchStore: useMatchStore(),
    getTexts: () => logStore.entries.map((e) => `${e.player ?? '-'} ${e.text}`),
  }
}

function place(cardId: string, position: Position) {
  const matchStore = useMatchStore()
  matchStore.selection = { type: 'library', cardId }
  matchStore.dropAt(position)
}

function move(from: Position, to: Position) {
  const matchStore = useMatchStore()
  matchStore.selection = { type: 'move', placementId: matchStore.getPlacementAt(from)!.id }
  matchStore.dropAt(to)
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

it('logs placed, moved, swapped, replaced and removed cards, newest first', () => {
  const { matchStore, getTexts } = setup()
  place(STRIKER, ATTACK_1)
  move(ATTACK_1, DEFENSE_2)
  place(KEEPER, ATTACK_1)
  move(ATTACK_1, DEFENSE_2)
  place(STRIKER, DEFENSE_2)
  matchStore.removePlacement(matchStore.getPlacementAt(ATTACK_1)!.id)

  expect(getTexts()).toEqual([
    'red retire Buteur (Attaque 1)',
    'red remplace Gardien par Buteur (Défense 2)',
    'red échange Gardien (Attaque 1) et Buteur (Défense 2)',
    'red place Gardien (Attaque 1)',
    'red déplace Buteur (Attaque 1 vers Défense 2)',
    'red place Buteur (Attaque 1)',
  ])
})

it('logs a turn under its own number and empties the log for a new match', () => {
  const { matchStore, getTexts } = setup()
  matchStore.fillTeam('red')
  matchStore.fillTeam('blue')
  matchStore.startPlay()
  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  matchStore.roll()
  vi.restoreAllMocks()
  const keeper = matchStore.getPlacementAt({ player: 'red', bar: 'goal', slot: 0 })!
  matchStore.toggleActivated(keeper.id)
  matchStore.toggleActivated(keeper.id)
  matchStore.changeScore('red', 1)
  matchStore.changeScore('red', -1)
  matchStore.endTurn()

  expect(
    useLogStore().entries.map(({ turn, player, text }) => `${turn} ${player ?? '-'} ${text}`),
  ).toEqual([
    '1 red termine son tour',
    '1 red perd un but : 0 - 0',
    '1 red marque un but : 1 - 0',
    "1 red annule l'activation de Gardien (Gardien)",
    '1 red active Gardien (Gardien)',
    '1 red lance 2d6 : 6 + 6 = 12',
    '1 - Les équipes sont prêtes, place au jeu',
    '0 blue complète son équipe au hasard (11 cartes)',
    '0 red complète son équipe au hasard (11 cartes)',
  ])

  matchStore.resetMatch()
  expect(getTexts()).toEqual([])
})

it('does not log actions that change nothing', () => {
  const { matchStore, getTexts } = setup()
  matchStore.startPlay()
  matchStore.changeScore('red', -1)
  matchStore.dropAt(ATTACK_1)
  expect(getTexts()).toEqual([])
})

it('logs a roll without a player before the match starts', () => {
  const { matchStore, getTexts } = setup()
  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  matchStore.roll()
  vi.restoreAllMocks()
  expect(getTexts()).toEqual(['- Lancer de 2d6 : 6 + 6 = 12'])
})
