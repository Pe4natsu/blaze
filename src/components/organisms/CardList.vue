<script setup lang="ts">
import BaseButton from '@/components/atoms/BaseButton.vue'
import CardButton from '@/components/molecules/CardButton.vue'
import { useCardStore } from '@/stores/cards'

const selectedId = defineModel<string | null>('selectedId', { required: true })

const cardStore = useCardStore()
</script>

<template>
  <section aria-label="Liste des cartes">
    <BaseButton variant="primary" @click="selectedId = cardStore.addCard()"
      >Nouvelle carte</BaseButton
    >
    <p v-if="cardStore.cards.length === 0" class="empty">Aucune carte pour le moment.</p>
    <ul v-else>
      <li v-for="card in cardStore.cards" :key="card.id">
        <CardButton
          :card="card"
          :is-selected="card.id === selectedId"
          @click="selectedId = card.id"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr));
  gap: 0.9rem;
  margin-top: 0.75rem;
}

.empty {
  margin-top: 0.75rem;
  color: var(--color-surface);
}
</style>
