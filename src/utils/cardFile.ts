import type { Card } from '@/types/game'

export class CardFileError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CardFileError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readText(card: Record<string, unknown>, field: string, label: string): string {
  const value = card[field] ?? ''
  if (typeof value !== 'string')
    throw new CardFileError(`${label} : "${field}" doit être du texte.`)
  return value
}

function parseCard(value: unknown, index: number, usedIds: Set<string>): Card {
  const label = `Carte ${index + 1}`
  if (!isRecord(value)) throw new CardFileError(`${label} : ce n'est pas une carte.`)

  const name = readText(value, 'name', label)
  if (!name.trim()) throw new CardFileError(`${label} : il manque le nom.`)

  // Files edited by hand often have missing or copy-pasted ids.
  const fileId = readText(value, 'id', label)
  const id = fileId && !usedIds.has(fileId) ? fileId : crypto.randomUUID()
  usedIds.add(id)

  return {
    id,
    name,
    effect: readText(value, 'effect', label),
    description: readText(value, 'description', label),
  }
}

export function parseCardFile(text: string): Card[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new CardFileError("Ce fichier n'est pas un JSON valide.")
  }

  if (!isRecord(data) || !Array.isArray(data.cards)) {
    throw new CardFileError('Ce fichier ne contient pas de liste "cards".')
  }
  const usedIds = new Set<string>()
  return data.cards.map((card, index) => parseCard(card, index, usedIds))
}

export function serializeCards(cards: Card[]): string {
  return JSON.stringify({ version: 1, cards }, null, 2)
}

export function downloadCards(cards: Card[]): void {
  const url = URL.createObjectURL(new Blob([serializeCards(cards)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'blaze-cartes.json'
  link.click()
  URL.revokeObjectURL(url)
}
