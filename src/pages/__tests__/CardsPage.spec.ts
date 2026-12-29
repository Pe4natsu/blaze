import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import CardsPage from '../CardsPage.vue'

beforeEach(() => {
  localStorage.clear()
  render(CardsPage, { global: { plugins: [createPinia()] } })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('creates a card and shows it in the list', async () => {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Nouvelle carte' }))

  const name = screen.getByLabelText('Nom')
  await user.clear(name)
  await user.type(name, 'Libero')
  await user.type(screen.getByLabelText('Effet'), 'Relancer un dé.')

  const card = await screen.findByRole('button', { name: /Libero/ })
  expect(card.textContent).toMatch(/Relancer un dé\./)
})

test('loads cards from a file and reports a broken one', async () => {
  const user = userEvent.setup()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const input = screen.getByLabelText('Fichier de cartes')

  await user.upload(input, new File(['oops'], 'bad.json', { type: 'application/json' }))
  expect((await screen.findByRole('alert')).textContent).toContain('JSON valide')
  screen.getByRole('button', { name: /Buteur/ })

  const content = JSON.stringify({ cards: [{ name: 'Libero' }] })
  await user.upload(input, new File([content], 'good.json', { type: 'application/json' }))
  await screen.findByRole('button', { name: /Libero/ })
  expect(screen.queryByRole('button', { name: /Buteur/ })).toBeNull()
  expect(screen.queryByRole('alert')).toBeNull()
})

test('restores the sample cards', async () => {
  const user = userEvent.setup()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  await user.click(screen.getByRole('button', { name: 'Nouvelle carte' }))
  screen.getByRole('button', { name: /Nouvelle carte.*Pas encore d'effet/ })
  await user.click(screen.getByRole('button', { name: 'Rétablir les exemples' }))
  expect(screen.queryByRole('button', { name: /Nouvelle carte.*Pas encore d'effet/ })).toBeNull()
  screen.getByRole('button', { name: /Buteur/ })
})
