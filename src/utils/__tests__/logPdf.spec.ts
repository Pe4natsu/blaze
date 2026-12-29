import { beforeEach, expect, it } from 'vitest'

import type { LogEntry } from '@/types/game'

import { createLogPdf } from '../logPdf'

/** Every text drawn in the PDF, in order. */
function getTexts(entries: LogEntry[]): string[] {
  const texts = createLogPdf(entries)
    .output()
    .matchAll(/\((.*)\) Tj/g)
  return Array.from(texts, ([, text = '']) => text.replace(/\\([()])/g, '$1'))
}

beforeEach(() => {
  for (const name of ['surface', 'ink', 'ink-soft', 'line', 'red', 'blue']) {
    document.documentElement.style.setProperty(`--color-${name}`, '#123456')
  }
})

it('lists the actions by turn, oldest first, with the player names', () => {
  const texts = getTexts([
    { id: '3', turn: 1, player: 'blue', text: 'place Buteur (Attaque 1)' },
    { id: '2', turn: 0, player: 'red', text: 'vide son \u00e9quipe \u26bd' },
    { id: '1', turn: 0, text: 'Modification' },
  ])
  expect(texts).toEqual([
    'JOURNAL',
    'Pr\u00e9paration',
    'Modification',
    'Rouge',
    'vide son \u00e9quipe ?',
    'Tour 1',
    'Bleu',
    'place Buteur (Attaque 1)',
  ])
})

it('continues a long log on more pages without losing an action', () => {
  const entries = Array.from({ length: 300 }, (_, i) => ({ id: `${i}`, turn: 1, text: `n${i}` }))
  expect(createLogPdf(entries).getNumberOfPages()).toBeGreaterThan(5)
  expect(getTexts(entries).filter((text) => /^n\d+$/.test(text))).toHaveLength(300)
})
