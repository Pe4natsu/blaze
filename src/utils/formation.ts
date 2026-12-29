import type { Card, MatchState, Placement, PlayerId, Position } from '@/types/game'

import { BAR_NAMES, BAR_SLOTS, TABLE_BARS, TEAM_SIZE } from './table'

export function createMatch(): MatchState {
  return {
    phase: 'setup',
    turn: 0,
    activePlayer: 'red',
    score: { red: 0, blue: 0 },
    placements: [],
    dice: { count: 2, sides: 6 },
    roll: [],
    rollCount: 0,
  }
}

/** Recognised by its displayed name, so it also works for cards created or loaded by players. */
export function isGoalkeeperCard(card: Card): boolean {
  return card.name.trim().toLowerCase() === BAR_NAMES.goal.toLowerCase()
}

export function hasGoalkeeper(team: Placement[]): boolean {
  return team.some((p) => p.bar === 'goal')
}

export function countOutfield(team: Placement[]): number {
  return team.filter((p) => p.bar !== 'goal').length
}

export function isTeamReady(team: Placement[]): boolean {
  return hasGoalkeeper(team) && team.length === TEAM_SIZE
}

export function getTeamPositions(player: PlayerId): Position[] {
  return TABLE_BARS.filter((tableBar) => tableBar.player === player).flatMap(({ bar }) =>
    Array.from({ length: BAR_SLOTS[bar] }, (_, slot) => ({ player, bar, slot })),
  )
}

export function pickRandom<T>(items: T[], count: number): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ item }) => item)
}
