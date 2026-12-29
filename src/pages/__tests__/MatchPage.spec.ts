import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import router from '@/router'

import MatchPage from '../MatchPage.vue'

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('plays a turn: place teams, roll, activate a card and score', async () => {
  const user = userEvent.setup()
  render(MatchPage, { global: { plugins: [createPinia(), router] } })

  const library = within(screen.getByRole('region', { name: 'Bibliothèque de cartes' }))
  await user.click(library.getByRole('button', { name: /Buteur/ }))
  await user.click(screen.getByRole('button', { name: 'Attaque Rouge, place 3 : vide' }))
  screen.getByRole('button', { name: 'Attaque Rouge, place 3 : Buteur' })

  const start = screen.getByRole<HTMLButtonElement>('button', { name: 'Commencer le match' })
  expect(start.disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Compléter Rouge au hasard' }))
  await user.click(screen.getByRole('button', { name: 'Compléter Bleu au hasard' }))
  await user.click(start)
  screen.getByText('Tour 1 : à Rouge de jouer')

  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  await user.click(screen.getByRole('button', { name: 'Lancer les dés' }))
  screen.getByText('Total 12')
  await user.click(screen.getByRole('button', { name: 'Attaque Rouge, place 3 : Buteur' }))
  await user.click(screen.getByRole('button', { name: 'Activer' }))
  screen.getByRole('button', { name: 'Attaque Rouge, place 3 : Buteur, activée' })

  await user.click(screen.getByRole('button', { name: 'Ajouter un but à Rouge' }))
  expect(screen.getByRole('status', { name: 'Score de Rouge' }).textContent).toBe('1')

  await user.click(screen.getByRole('button', { name: 'Fin du tour' }))
  screen.getByText('Tour 2 : à Bleu de jouer')

  const log = within(screen.getByRole('region', { name: 'Journal' }))
  const lines = log.getAllByRole('listitem').map((line) => line.textContent?.trim())
  expect(lines[0]).toBe('Rouge place Buteur (Attaque 3)')
  expect(lines.slice(-2)).toEqual(['Rouge marque un but : 1 - 0', 'Rouge termine son tour'])

  await user.click(log.getByRole('button', { name: 'Effacer le journal' }))
  expect(log.queryAllByRole('listitem')).toHaveLength(0)
  expect(screen.getByRole('status', { name: 'Score de Rouge' }).textContent).toBe('1')
})

test('rolls the dice before the match has started', async () => {
  const user = userEvent.setup()
  render(MatchPage, { global: { plugins: [createPinia(), router] } })

  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  await user.click(screen.getByRole('button', { name: 'Lancer les dés' }))
  expect(screen.queryByText('Total 12')).not.toBeNull()
})

test('removes a card dragged outside the table, but not one dropped elsewhere on it', async () => {
  const user = userEvent.setup()
  render(MatchPage, { global: { plugins: [createPinia(), router] } })
  const library = screen.getByRole('region', { name: 'Bibliothèque de cartes' })
  await user.click(within(library).getByRole('button', { name: /Buteur/ }))
  await user.click(screen.getByRole('button', { name: 'Attaque Rouge, place 3 : vide' }))
  const card = screen.getByRole('button', { name: 'Attaque Rouge, place 3 : Buteur' })

  await fireEvent.dragStart(card)
  await fireEvent.drop(screen.getByRole('region', { name: 'Table' }))
  await fireEvent.dragEnd(card)
  expect(card.getAttribute('aria-label')).toBe('Attaque Rouge, place 3 : Buteur')

  await fireEvent.dragStart(card)
  await fireEvent.dragOver(library)
  expect(screen.queryByText('Retirer')).not.toBeNull()
  await fireEvent.drop(library)
  expect(screen.queryByText('Retirer')).toBeNull()
  expect(card.getAttribute('aria-label')).toBe('Attaque Rouge, place 3 : vide')
})

test('drops a card on a bar without aiming at a spot', async () => {
  render(MatchPage, { global: { plugins: [createPinia(), router] } })
  const library = screen.getByRole('region', { name: 'Bibliothèque de cartes' })
  const bar = screen.getByRole('group', { name: 'Attaque Rouge' })

  await fireEvent.dragStart(within(library).getByRole('button', { name: /Buteur/ }))
  // jsdom has no DragEvent, and its fallback carries no pointer position.
  await fireEvent(bar, new MouseEvent('drop', { bubbles: true, clientY: 0 }))
  expect(within(bar).queryByRole('button', { name: /Buteur/ })).not.toBeNull()
})
