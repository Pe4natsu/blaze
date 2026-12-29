import { cleanup, render, screen } from '@testing-library/vue'
import { afterEach, expect, it } from 'vitest'

import router from '@/router'

import AppHeader from '../AppHeader.vue'

afterEach(cleanup)

it.each([
  ['/', { Accueil: '#/', Cartes: '#/cards' }],
  ['/multiplayer', { Accueil: '#/', Cartes: '#/cards' }],
  ['/cards', { Accueil: '#/', Cartes: '#/cards' }],
  ['/local', { Accueil: '#/', Match: '#/local', Cartes: '#/local/cards' }],
  ['/local/cards', { Accueil: '#/', Match: '#/local', Cartes: '#/local/cards' }],
  ['/tutorial', { Accueil: '#/', Match: '#/tutorial', Cartes: '#/tutorial/cards' }],
  ['/tutorial/cards', { Accueil: '#/', Match: '#/tutorial', Cartes: '#/tutorial/cards' }],
  ['/room/abc234', { Accueil: '#/', Match: '#/room/abc234', Cartes: '#/room/abc234/cards' }],
  ['/room/abc234/cards', { Accueil: '#/', Match: '#/room/abc234', Cartes: '#/room/abc234/cards' }],
])('links to the match only inside a game: %s', async (path, expected) => {
  await router.push(path)
  render(AppHeader, { global: { plugins: [router] } })
  const links = screen.getAllByRole('link')
  expect(
    Object.fromEntries(links.map((link) => [link.textContent, link.getAttribute('href')])),
  ).toEqual(expected)
})
