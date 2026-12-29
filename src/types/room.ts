import type { Card, LogEntry, MatchState } from './game'

/** Everything the players of a room share. */
export interface GameState {
  match: MatchState
  cards: Card[]
  log: LogEntry[]
}

/** New JSON value of each changed part of the game, or null for a removed one. */
export type GamePatch = Record<string, string | null>

export interface GameUpdate {
  patch: GamePatch
  /** Number of this update, counted by its sender. */
  seq: number
  /** Last update the sender has received from the other side. */
  ack: number
}

export type GuestMessage = { type: 'join'; password: string } | ({ type: 'update' } & GameUpdate)

export type HostMessage =
  { type: 'welcome'; game: GameState } | { type: 'denied' } | ({ type: 'update' } & GameUpdate)

/**
 * - waiting: the host is away, or the room does not exist
 * - offline: the connection failed
 */
export type RoomStatus =
  'connecting' | 'online' | 'waiting' | 'offline' | 'password' | 'wrong-password'

/** What the creator of a room keeps in the browser. */
export interface RoomSave {
  password: string
  game: GameState
}
