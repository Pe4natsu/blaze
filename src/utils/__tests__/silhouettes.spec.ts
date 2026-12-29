import { expect, it } from 'vitest'

import { SAMPLE_CARDS } from '../sampleCards'
import { getSilhouettePath } from '../silhouettes'

const card = { id: 'a', name: 'Buteur', effect: '', description: '' }

it('keeps the same silhouette when a card is edited', () => {
  expect(getSilhouettePath({ ...card, name: 'Ailier', effect: 'x' })).toBe(getSilhouettePath(card))
})

it('gives the goalkeeper card its own silhouette', () => {
  expect(getSilhouettePath({ ...card, name: 'Gardien' })).not.toBe(getSilhouettePath(card))
})

it('gives every sample card a different silhouette', () => {
  expect(new Set(SAMPLE_CARDS.map(getSilhouettePath)).size).toBe(SAMPLE_CARDS.length)
})
