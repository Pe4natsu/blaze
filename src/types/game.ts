export const PLAYER_IDS = ['red', 'blue'] as const
export type PlayerId = (typeof PLAYER_IDS)[number]

export const BAR_IDS = ['goal', 'defense', 'midfield', 'attack'] as const
export type BarId = (typeof BAR_IDS)[number]

export interface Card {
  id: string
  name: string
  effect: string
  description: string
}

export interface Position {
  player: PlayerId
  bar: BarId
  slot: number
}

export interface Placement extends Position {
  id: string
  cardId: string
  isActivated: boolean
}

export type Phase = 'setup' | 'play'

export interface DiceSettings {
  count: number
  sides: number
}

export interface MatchState {
  phase: Phase
  /** 0 until the match has been started. */
  turn: number
  activePlayer: PlayerId
  score: Record<PlayerId, number>
  placements: Placement[]
  dice: DiceSettings
  roll: number[]
  /** Tells a new roll from the previous one, even when the same numbers come up twice. */
  rollCount: number
}

export interface LogEntry {
  id: string
  /** 0 before the match has been started. */
  turn: number
  /** Who acted. The name is shown before the text. */
  player?: PlayerId
  text: string
  /** Only for a roll, so it can wait for the dice to land. */
  diceCount?: number
}

export type Selection =
  | { type: 'library'; cardId: string; isDragged?: boolean }
  | { type: 'inspect'; placementId: string }
  | { type: 'move'; placementId: string; isDragged?: boolean }
