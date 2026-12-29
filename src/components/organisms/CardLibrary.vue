<script setup lang="ts">
import { RouterLink } from 'vue-router'

import BasePanel from '@/components/atoms/BasePanel.vue'
import CardButton from '@/components/molecules/CardButton.vue'
import { useGameRoutes } from '@/composables/useGameRoutes'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'
import { prepareDrag } from '@/utils/drag'

const cardStore = useCardStore()
const matchStore = useMatchStore()
const gameRoutes = useGameRoutes()

function isSelected(cardId: string): boolean {
  const { selection } = matchStore
  return selection?.type === 'library' && selection.cardId === cardId
}

function handleSelect(cardId: string) {
  matchStore.selection = isSelected(cardId) ? null : { type: 'library', cardId }
}

function handleDragStart(event: DragEvent, cardId: string) {
  prepareDrag(event, cardId)
  matchStore.selection = { type: 'library', cardId, isDragged: true }
}
</script>

<template>
  <BasePanel aria-label="Bibliothèque de cartes">
    <h2>Cartes</h2>
    <p class="hint">Glissez une carte sur une place, ou cliquez sur la carte puis sur la place.</p>
    <p v-if="cardStore.cards.length === 0">
      Aucune carte pour le moment. <RouterLink :to="gameRoutes.cards">Créez-en une</RouterLink>.
    </p>
    <ul v-else>
      <li v-for="card in cardStore.cards" :key="card.id">
        <CardButton
          :card="card"
          :is-selected="isSelected(card.id)"
          draggable="true"
          @click="handleSelect(card.id)"
          @dragstart="handleDragStart($event, card.id)"
          @dragend="matchStore.selection = null"
        />
      </li>
    </ul>
  </BasePanel>
</template>

<style scoped>
.hint {
  color: var(--color-ink-soft);
  font-size: 0.87rem;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
  gap: 0.75rem;
  max-height: 27rem;
  overflow-y: auto;
  padding: 5px;
}
</style>
