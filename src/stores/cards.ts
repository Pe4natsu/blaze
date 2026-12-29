import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'

import type { Card } from '@/types/game'
import { SAMPLE_CARDS } from '@/utils/sampleCards'

export const useCardStore = defineStore('cards', () => {
  const cards = useLocalStorage<Card[]>('blaze:cards:v1', () => structuredClone(SAMPLE_CARDS))
  const cardsById = computed(() => new Map(cards.value.map((card) => [card.id, card])))

  function addCard(): string {
    const id = crypto.randomUUID()
    cards.value.push({ id, name: 'Nouvelle carte', effect: '', description: '' })
    return id
  }

  function updateCard(updated: Card) {
    cards.value = cards.value.map((card) => (card.id === updated.id ? updated : card))
  }

  function deleteCard(id: string) {
    cards.value = cards.value.filter((card) => card.id !== id)
  }

  function replaceCards(newCards: Card[]) {
    cards.value = newCards
  }

  return { cards, cardsById, addCard, updateCard, deleteCard, replaceCards }
})
