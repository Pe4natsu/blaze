import { describe, expect, it } from 'vitest'

import { parseCardFile, serializeCards } from '../cardFile'

function fileWith(...cards: unknown[]): string {
  return JSON.stringify({ cards })
}

describe('card files', () => {
  it('loads back exactly what was saved', () => {
    const cards = [
      {
        id: 'a',
        name: 'Libéro',
        effect: 'Relancer un dé.',
        description: 'Rapide.',
      },
      { id: 'b', name: 'Buteur', effect: '', description: '' },
    ]
    expect(parseCardFile(serializeCards(cards))).toEqual(cards)
  })

  it('accepts a hand-written card with only a name', () => {
    expect(parseCardFile(fileWith({ name: 'Libero' }))).toEqual([
      { id: expect.any(String), name: 'Libero', effect: '', description: '' },
    ])
  })

  it('gives copy-pasted cards their own id', () => {
    const [first, second] = parseCardFile(fileWith({ id: 'a', name: 'A' }, { id: 'a', name: 'B' }))
    expect(first?.id).toBe('a')
    expect(second?.id).not.toBe('a')
  })

  it.each([
    ['not json', 'JSON valide'],
    ['[]', 'pas de liste "cards"'],
    [fileWith('Libero'), "Carte 1 : ce n'est pas une carte"],
    [fileWith({ name: 'A' }, { effect: 'x' }), 'Carte 2 : il manque le nom'],
    [fileWith({ name: 'A', effect: 3 }), '"effect" doit être du texte'],
  ])('rejects %s', (text, message) => {
    expect(() => parseCardFile(text)).toThrow(message)
  })
})
