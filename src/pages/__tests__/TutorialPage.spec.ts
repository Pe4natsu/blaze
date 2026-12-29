import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, within } from '@testing-library/vue'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import App from '@/App.vue'
import { TUTORIAL_STEPS } from '@/content/tutorial'
import router from '@/router'

const user = userEvent.setup()

function getGuide() {
  return within(screen.getByRole('region', { name: 'Tutoriel' }))
}

/** Names of the elements that glow. */
function getGlowing(): (string | null)[] {
  const rules = [...document.querySelectorAll('.tutorial style')].map((style) => style.textContent)
  const selector = rules.join('').match(/^:is\((.*)\):not/)?.[1]
  if (!selector) return []
  return [...document.querySelectorAll(selector)].map(
    (element) => element.getAttribute('aria-label') ?? element.textContent.trim(),
  )
}

async function click(name: string | RegExp) {
  await user.click(screen.getByRole('button', { name }))
}

beforeEach(async () => {
  localStorage.clear()
  await router.push('/')
  render(App, { global: { plugins: [createPinia(), router] } })
  await user.click(await screen.findByRole('link', { name: /Tutoriel/ }))
  await screen.findByRole('region', { name: 'Table' })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('waits for each action, then explains why it is useful', async () => {
  const guide = getGuide()
  guide.getByText(TUTORIAL_STEPS[0]!.task)
  const library = within(screen.getByRole('region', { name: 'Bibliothèque de cartes' }))
  await user.click(library.getByRole('button', { name: /Buteur/ }))
  expect(guide.queryByText("C'est fait !")).toBeNull()
  expect(getGlowing()).toContain('Attaque Rouge, place 3 : vide')
  await click('Attaque Rouge, place 3 : vide')
  guide.getByText("C'est fait !")
  expect(getGlowing()).toEqual([])
  await click('Continuer')

  guide.getByRole('heading', { name: /Retirez-la/ })
  expect(getGlowing()).toEqual(['Attaque Rouge, place 3 : Buteur'])
  await click('Attaque Rouge, place 3 : Buteur')
  expect(getGlowing()).toEqual(['Retirer'])
  await click('Retirer')
  guide.getByText("C'est fait !")
  // The game saved in this browser is still the empty one.
  expect(localStorage.getItem('blaze:match:v1') ?? '').not.toContain('sample-striker')
})

it('can be skipped to the end, with the table always ready for the next step', async () => {
  const guide = getGuide()
  for (const { title, page } of TUTORIAL_STEPS) {
    guide.getByRole('heading', { name: new RegExp(title) })
    if (page === 'cards') guide.getByText(/Ouvrez l'onglet "Cartes"/)
    expect(getGlowing()).not.toEqual([])
    expect(guide.queryByText("C'est fait !")).toBeNull()
    await click('Passer')
  }
  guide.getByRole('link', { name: 'Créer une salle' })
})

it('keeps going across both pages', async () => {
  const guide = getGuide()
  const index = TUTORIAL_STEPS.findIndex((step) => step.page === 'cards')
  for (let i = 0; i < index; i++) await click('Passer')
  await user.click(screen.getByRole('link', { name: 'Cartes' }))
  await user.click(await screen.findByRole('button', { name: 'Nouvelle carte' }))
  await user.type(screen.getByLabelText('Effet'), 'Relancer un dé.')
  expect(guide.queryByText("C'est fait !")).not.toBeNull()
})
