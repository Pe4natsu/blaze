import { describe, expect, it } from 'vitest'

import { rollDice } from '../dice'

describe('rollDice', () => {
  it('rolls the requested number of dice and reaches every side', () => {
    const roll = rollDice({ count: 2000, sides: 4 })
    expect(roll).toHaveLength(2000)
    expect([...new Set(roll)].sort()).toEqual([1, 2, 3, 4])
  })
})
