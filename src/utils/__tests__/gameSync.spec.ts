import { expect, it } from 'vitest'

import type { GameState, GameUpdate } from '@/types/room'

import { createMatch } from '../formation'
import { createGameLink } from '../gameSync'

function createGame(): GameState {
  const card = { id: 'a', name: 'Buteur', effect: '', description: '' }
  return { match: createMatch(), cards: [card], log: [] }
}

/** Two linked games whose messages wait until they are delivered. */
function setup() {
  const host = createGame()
  const guest = createGame()
  const toGuest: GameUpdate[] = []
  const toHost: GameUpdate[] = []
  const hostLink = createGameLink(host, true, (update) => toGuest.push(update))
  const guestLink = createGameLink(guest, false, (update) => toHost.push(update))
  function deliver() {
    while (toGuest.length > 0 || toHost.length > 0) {
      for (const update of toGuest.splice(0)) guestLink.receive(update)
      for (const update of toHost.splice(0)) hostLink.receive(update)
    }
  }
  return { host, guest, hostLink, guestLink, deliver }
}

const placement = { player: 'red', bar: 'goal', slot: 0, cardId: 'a', isActivated: false } as const

it('copies additions, changes and removals to the other side', () => {
  const { host, guest, hostLink, guestLink, deliver } = setup()
  host.match.placements.push({ ...placement, id: 'p' })
  host.match.roll = [3, 4]
  host.log.unshift({ id: 'l1', turn: 0, text: 'one' })
  host.log.unshift({ id: 'l2', turn: 0, text: 'two' })
  hostLink.push()
  deliver()
  expect(guest).toEqual(host)
  expect(guest.log.map((entry) => entry.text)).toEqual(['two', 'one'])

  guest.match.placements.pop()
  guest.cards[0]!.name = 'Gardien'
  guestLink.push()
  deliver()
  expect(host.match.placements).toEqual([])
  expect(host).toEqual(guest)
})

it('keeps both changes when players change different things at the same time', () => {
  const { host, guest, hostLink, guestLink, deliver } = setup()
  host.match.score.red = 1
  guest.match.score.blue = 2
  hostLink.push()
  guestLink.push()
  deliver()
  expect(host.match.score).toEqual({ red: 1, blue: 2 })
  expect(guest).toEqual(host)
})

it('ends up the same on both sides when players change the same thing at the same time', () => {
  const { host, guest, hostLink, guestLink, deliver } = setup()
  host.match.turn = 5
  guest.match.turn = 7
  hostLink.push()
  guestLink.push()
  guest.match.turn = 8
  guestLink.push()
  deliver()
  expect([host.match.turn, guest.match.turn]).toEqual([8, 8])

  host.match.turn = 9
  hostLink.push()
  deliver()
  expect(guest.match.turn).toBe(9)
})
