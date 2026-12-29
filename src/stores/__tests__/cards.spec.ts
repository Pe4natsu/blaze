import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, it } from 'vitest'

import { SAMPLE_CARDS } from '@/utils/sampleCards'

import { useCardStore } from '../cards'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

it('replaces samples saved by the first version and keeps created cards', () => {
  const oldSample = {
    id: 'sample-striker',
    name: 'Striker',
    effect: 'Score 1 goal.',
    description: 'Loud.',
  }
  const ownCard = { id: 'own', name: 'Joker', effect: 'Relancer un dé.', description: '' }
  localStorage.setItem('blaze:cards:v1', JSON.stringify([oldSample, ownCard]))

  expect(useCardStore().cards).toEqual([...SAMPLE_CARDS, ownCard])
})
