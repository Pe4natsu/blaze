<script setup lang="ts">
import { computed, ref } from 'vue'

import BasePanel from '@/components/atoms/BasePanel.vue'
import CardFileActions from '@/components/organisms/CardFileActions.vue'
import CardForm from '@/components/organisms/CardForm.vue'
import CardList from '@/components/organisms/CardList.vue'
import SidebarLayout from '@/components/templates/SidebarLayout.vue'
import { useCardStore } from '@/stores/cards'

const cardStore = useCardStore()

const selectedId = ref<string | null>(null)
const selectedCard = computed(() =>
  selectedId.value === null ? undefined : cardStore.cardsById.get(selectedId.value),
)

function handleDelete() {
  const card = selectedCard.value
  if (!card) return
  if (!window.confirm(`Supprimer "${card.name}" ? Elle sera aussi retirée de la table.`)) return
  cardStore.deleteCard(card.id)
  selectedId.value = null
}
</script>

<template>
  <SidebarLayout side-label="Éditeur de carte" is-side-first>
    <template #top>
      <div class="heading">
        <h1>Cartes</h1>
        <CardFileActions @replaced="selectedId = null" />
      </div>
    </template>
    <CardList v-model:selected-id="selectedId" />
    <template #side>
      <BasePanel>
        <CardForm
          v-if="selectedCard"
          :key="selectedCard.id"
          :model-value="selectedCard"
          @update:model-value="cardStore.updateCard"
          @delete="handleDelete"
        />
        <p v-else>Sélectionnez une carte pour la modifier.</p>
      </BasePanel>
    </template>
  </SidebarLayout>
</template>

<style scoped>
.heading {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  justify-content: space-between;
  gap: 0.75rem;
}

h1 {
  color: var(--color-surface);
}
</style>
