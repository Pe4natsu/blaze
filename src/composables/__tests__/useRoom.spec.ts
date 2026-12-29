import { cleanup, render } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { useMatchStore } from '@/stores/match'
import { useRoomGameStore } from '@/stores/roomGame'
import { createMatch } from '@/utils/formation'
import { loadRoom, saveRoom } from '@/utils/roomStorage'

import { useRoom } from '../useRoom'

/** Replaces the network: peers of the same page find each other by id. */
vi.mock('peerjs', async () => {
  const { EventEmitter } = await import('node:events')
  const peers = new Map<string, FakePeer>()

  class FakeConnection extends EventEmitter {
    other?: FakeConnection
    send(data: string) {
      queueMicrotask(() => this.other?.emit('data', data))
    }
  }

  class FakePeer extends EventEmitter {
    connections: FakeConnection[] = []
    constructor(readonly id: string = crypto.randomUUID()) {
      super()
      const isTaken = peers.has(id)
      if (!isTaken) peers.set(id, this)
      queueMicrotask(() =>
        isTaken ? this.emit('error', { type: 'unavailable-id' }) : this.emit('open', id),
      )
    }
    connect(id: string) {
      const near = new FakeConnection()
      const host = peers.get(id)
      queueMicrotask(() => {
        if (!host) return this.emit('error', { type: 'peer-unavailable' })
        const far = new FakeConnection()
        near.other = far
        far.other = near
        this.connections.push(near)
        host.connections.push(far)
        host.emit('connection', far)
        near.emit('open')
      })
      return near
    }
    destroy() {
      if (peers.get(this.id) === this) peers.delete(this.id)
      for (const { other } of this.connections) queueMicrotask(() => other?.emit('close'))
    }
  }
  return { Peer: FakePeer }
})

const ROOM = 'abc234'

function openTab() {
  let tab!: ReturnType<typeof useRoom> & {
    match: ReturnType<typeof useMatchStore>
    roomGame: ReturnType<typeof useRoomGameStore>
  }
  const component = {
    setup() {
      tab = { match: useMatchStore(), roomGame: useRoomGameStore(), ...useRoom(ROOM) }
      return () => null
    },
  }
  const { unmount } = render(component, { global: { plugins: [createPinia()] } })
  return { ...tab, unmount }
}

function createRoom(password = '') {
  const cards = [{ id: 'a', name: 'Buteur', effect: '', description: '' }]
  saveRoom(ROOM, { password, game: { match: createMatch(), cards, log: [] } })
}

const settle = () => vi.advanceTimersByTimeAsync(10)

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('shares the game both ways and leaves the local game alone', async () => {
  createRoom()
  const host = openTab()
  await settle()
  // Same browser, so this also checks that a second tab does not try to be the host.
  const guest = openTab()
  await settle()
  expect([host.isHost.value, guest.isHost.value]).toEqual([true, false])
  expect(host.guestCount.value).toBe(1)

  guest.match.changeScore('blue', 1)
  await settle()
  host.match.changeScore('red', 1)
  await settle()
  expect(host.match.match.score).toEqual({ red: 1, blue: 1 })
  expect(guest.match.match).toEqual(host.match.match)
  expect(loadRoom(ROOM)?.game.match.score).toEqual({ red: 1, blue: 1 })

  guest.unmount()
  await settle()
  expect(host.guestCount.value).toBe(0)
  expect(guest.match.match.score).toEqual({ red: 0, blue: 0 })
})

it('asks for the password, then remembers it for this tab', async () => {
  createRoom('secret')
  const host = openTab()
  await settle()
  localStorage.clear()

  const guest = openTab()
  await settle()
  expect(guest.status.value).toBe('password')
  expect(guest.roomGame.game).toBeNull()
  guest.submitPassword('nope')
  await settle()
  expect(guest.status.value).toBe('wrong-password')
  expect(host.guestCount.value).toBe(0)
  guest.submitPassword('secret')
  await settle()
  expect(guest.status.value).toBe('online')

  guest.unmount()
  const refreshed = openTab()
  await settle()
  expect(refreshed.status.value).toBe('online')
})

it('reconnects with the saved game when the host comes back', async () => {
  createRoom()
  const host = openTab()
  await settle()
  const save = loadRoom(ROOM)!
  localStorage.clear()
  const guest = openTab()
  await settle()

  host.unmount()
  await settle()
  expect(guest.status.value).toBe('waiting')

  save.game.match.turn = 3
  saveRoom(ROOM, save)
  openTab()
  await settle()
  localStorage.clear()
  await vi.advanceTimersByTimeAsync(5000)
  expect(guest.status.value).toBe('online')
  expect(guest.match.match.turn).toBe(3)
})
