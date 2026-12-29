<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import CardFace from '@/components/atoms/CardFace.vue'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'

const cardStore = useCardStore()
const matchStore = useMatchStore()

const placement = computed(() => matchStore.selectedPlacement)

const card = computed(() => {
  const { selection } = matchStore
  const cardId = selection?.type === 'library' ? selection.cardId : placement.value?.cardId
  return cardId === undefined ? undefined : cardStore.cardsById.get(cardId)
})

function handleMove() {
  if (!placement.value) return
  matchStore.selection = { type: 'move', placementId: placement.value.id }
}
</script>

<template>
  <BasePanel aria-label="Carte sélectionnée">
    <p v-if="!card" class="hint">
      Sélectionnez une carte sur la table pour lire son effet. Glissez-la hors de la table pour la
      retirer.
    </p>
    <div v-else class="content">
      <CardFace :card="card" :player="placement?.player" :is-activated="placement?.isActivated" />
      <div v-if="matchStore.selection?.type === 'inspect' && placement" class="actions">
        <ButtonRow>
          <BaseButton
            v-if="matchStore.match.phase === 'play'"
            data-tutorial="activate"
            variant="primary"
            @click="matchStore.toggleActivated(placement.id)"
          >
            {{ placement.isActivated ? "Annuler l'activation" : 'Activer' }}
          </BaseButton>
          <BaseButton data-tutorial="move" @click="handleMove">Déplacer</BaseButton>
          <BaseButton
            v-if="matchStore.canRemove(placement)"
            data-tutorial="remove"
            variant="danger"
            @click="matchStore.removePlacement(placement.id)"
          >
            Retirer
          </BaseButton>
        </ButtonRow>
        <p v-if="card.description" class="description">{{ card.description }}</p>
      </div>
      <div v-else class="actions">
        <p class="hint" role="status">
          Choisissez une place sur la table. Si elle est occupée,
          {{
            matchStore.selection?.type === 'move'
              ? 'les deux cartes sont échangées'
              : 'la carte est remplacée'
          }}.
        </p>
        <BaseButton class="cancel" @click="matchStore.selection = null">Annuler</BaseButton>
      </div>
    </div>
  </BasePanel>
</template>

<style scoped>
.content {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.actions {
  display: grid;
  gap: 0.5rem;
}

.cancel {
  justify-self: start;
}

.hint {
  color: var(--color-ink-soft);
}

.description {
  overflow-wrap: anywhere;
  font-size: 0.87rem;
  font-style: italic;
}
</style>
