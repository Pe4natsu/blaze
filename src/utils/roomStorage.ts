import type { RoomSave } from '@/types/room'

// Without the letters and digits that look alike (0/o, 1/i/l).
const ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const ID_LENGTH = 6

export function createRoomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(ID_LENGTH))
  return Array.from(bytes, (byte) => ID_ALPHABET[byte % ID_ALPHABET.length]).join('')
}

/** Accepts a room code or a whole room link. */
export function parseRoomId(text: string): string | undefined {
  const code = text.split('/room/').at(-1) ?? ''
  return code.toLowerCase().match(/[a-z0-9]+/)?.[0]
}

/** Only the browser that created the room has a save, which is what makes it the host. */
export function loadRoom(roomId: string): RoomSave | undefined {
  const json = localStorage.getItem(`blaze:room:${roomId}`)
  return json === null ? undefined : JSON.parse(json)
}

export function saveRoom(roomId: string, save: RoomSave) {
  localStorage.setItem(`blaze:room:${roomId}`, JSON.stringify(save))
}

/** Kept for this tab only, so refreshing the page does not ask for the password again. */
export function loadGuestPassword(roomId: string): string {
  return sessionStorage.getItem(`blaze:room-password:${roomId}`) ?? ''
}

export function saveGuestPassword(roomId: string, password: string) {
  sessionStorage.setItem(`blaze:room-password:${roomId}`, password)
}
