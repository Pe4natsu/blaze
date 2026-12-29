import { useEventListener } from '@vueuse/core'
import { type DataConnection, Peer } from 'peerjs'
import { computed, onBeforeUnmount, ref, shallowReactive, watch } from 'vue'

import { useRoomGameStore } from '@/stores/roomGame'
import type { GuestMessage, HostMessage, RoomSave, RoomStatus } from '@/types/room'
import { createGameLink, type GameLink } from '@/utils/gameSync'
import { loadGuestPassword, loadRoom, saveGuestPassword, saveRoom } from '@/utils/roomStorage'

const RETRY_DELAY = 4000
const JOIN_TIMEOUT = 15000

/**
 * Connects to a room for as long as the component is mounted. The browser that created the room is
 * its host: it holds the game, and every guest is connected to it.
 */
export function useRoom(roomId: string) {
  const roomGame = useRoomGameStore()
  const status = ref<RoomStatus>('connecting')
  const isHost = ref(false)
  const links = shallowReactive(new Map<DataConnection, GameLink>())
  const guestCount = computed(() => (isHost.value ? links.size : 0))

  // PeerJS ids are shared by every app using its public server.
  const hostPeerId = `blaze-baby-foot-${roomId}`
  let peer: Peer | undefined
  let hostPassword = ''
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(
    () => roomGame.game,
    (game) => {
      if (!game) return
      for (const link of links.values()) link.push()
      if (isHost.value) saveRoom(roomId, { password: hostPassword, game })
    },
    { deep: true },
  )

  function connect() {
    const save = loadRoom(roomId)
    if (save) host(save)
    else join(loadGuestPassword(roomId))
  }

  function disconnect() {
    clearTimeout(timer)
    const previous = peer
    // Cleared first, so events from the closing peer are ignored.
    peer = undefined
    links.clear()
    isHost.value = false
    previous?.destroy()
  }

  function retry(reason: RoomStatus) {
    disconnect()
    status.value = reason
    timer = setTimeout(connect, RETRY_DELAY)
  }

  function host(save: RoomSave) {
    disconnect()
    const current = new Peer(hostPeerId)
    peer = current

    // Also runs after each reconnection to the PeerJS server.
    current.on('open', () => {
      if (peer !== current || isHost.value) return
      hostPassword = save.password
      roomGame.game = save.game
      isHost.value = true
      status.value = 'online'
    })
    current.on('connection', (connection) => {
      connection.on('data', (data) => handleGuestMessage(connection, JSON.parse(String(data))))
      connection.on('close', () => links.delete(connection))
    })
    current.on('error', (error) => {
      // Once open, the guests stay connected even if the PeerJS server is lost.
      if (peer !== current || isHost.value) return
      // The room is already open in another tab of this browser.
      if (error.type === 'unavailable-id') join(save.password)
      else retry('offline')
    })
    current.on('disconnected', () => {
      if (peer !== current || !isHost.value) return
      clearTimeout(timer)
      timer = setTimeout(() => current.reconnect(), RETRY_DELAY)
    })
  }

  function handleGuestMessage(connection: DataConnection, message: GuestMessage) {
    const send = (reply: HostMessage) => connection.send(JSON.stringify(reply))
    if (message.type === 'update') return links.get(connection)?.receive(message)

    const { game } = roomGame
    if (!game || message.password !== hostPassword) return send({ type: 'denied' })
    links.set(
      connection,
      createGameLink(game, true, (update) => send({ type: 'update', ...update })),
    )
    send({ type: 'welcome', game })
  }

  function join(password: string) {
    disconnect()
    const current = new Peer()
    peer = current
    timer = setTimeout(() => retry('offline'), JOIN_TIMEOUT)

    current.on('open', () => {
      if (peer !== current) return
      const connection = current.connect(hostPeerId, { reliable: true })
      const send = (message: GuestMessage) => connection.send(JSON.stringify(message))
      connection.on('open', () => send({ type: 'join', password }))
      connection.on('data', (data) => {
        if (peer === current) handleHostMessage(connection, JSON.parse(String(data)), password)
      })
      connection.on('close', () => {
        if (peer === current) retry('waiting')
      })
    })
    current.on('error', (error) => {
      // Once connected to the host, the PeerJS server is no longer needed.
      if (peer !== current || links.size > 0) return
      retry(error.type === 'peer-unavailable' ? 'waiting' : 'offline')
    })
  }

  function handleHostMessage(connection: DataConnection, message: HostMessage, password: string) {
    if (message.type === 'update') return links.get(connection)?.receive(message)
    if (message.type === 'denied') {
      disconnect()
      status.value = password ? 'wrong-password' : 'password'
      return
    }
    clearTimeout(timer)
    saveGuestPassword(roomId, password)
    roomGame.game = message.game
    links.set(
      connection,
      // Read back from the store, because only its reactive version updates the page.
      createGameLink(roomGame.game, false, (update) =>
        connection.send(JSON.stringify({ type: 'update', ...update })),
      ),
    )
    status.value = 'online'
  }

  function submitPassword(password: string) {
    status.value = 'connecting'
    join(password)
  }

  // Tells the other players at once, instead of after a timeout.
  useEventListener(window, 'pagehide', disconnect)
  onBeforeUnmount(() => {
    disconnect()
    roomGame.game = null
  })
  connect()

  return { status, isHost, guestCount, submitPassword }
}
