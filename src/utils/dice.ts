import type { DiceSettings } from '@/types/game'

export const DICE_COUNTS = [1, 2, 3, 4, 5, 6]
export const DICE_SIDES = [4, 6, 8, 10, 12, 20]

export function rollDice({ count, sides }: DiceSettings): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
}

export function sumDice(roll: number[]): number {
  return roll.reduce((sum, die) => sum + die, 0)
}
