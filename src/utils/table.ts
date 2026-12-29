import type { BarId, PlayerId } from '@/types/game'

export const OUTFIELD_SIZE = 10
export const TEAM_SIZE = OUTFIELD_SIZE + 1

export const PLAYER_NAMES: Record<PlayerId, string> = { red: 'Rouge', blue: 'Bleu' }

export const BAR_NAMES: Record<BarId, string> = {
  goal: 'Gardien',
  defense: 'Défense',
  midfield: 'Milieu',
  attack: 'Attaque',
}

/** Every outfield bar can hold the whole outfield team, so any formation is possible. */
export const BAR_SLOTS: Record<BarId, number> = {
  goal: 1,
  defense: OUTFIELD_SIZE,
  midfield: OUTFIELD_SIZE,
  attack: OUTFIELD_SIZE,
}

/** Bars from left to right, as on a real table. */
export const TABLE_BARS: { player: PlayerId; bar: BarId }[] = [
  { player: 'red', bar: 'goal' },
  { player: 'red', bar: 'defense' },
  { player: 'blue', bar: 'attack' },
  { player: 'red', bar: 'midfield' },
  { player: 'blue', bar: 'midfield' },
  { player: 'red', bar: 'attack' },
  { player: 'blue', bar: 'defense' },
  { player: 'blue', bar: 'goal' },
]
