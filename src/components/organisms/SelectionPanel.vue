<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import CardSummary from '@/components/molecules/CardSummary.vue'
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
  <BasePanel class="selection" aria-label="Carte sélectionnée">
    <p v-if="!card" class="hint">Sélectionnez une carte sur la table pour lire son effet.</p>
    <template v-else>
      <CardSummary :card="card" />
      <template v-if="matchStore.selection?.type === 'inspect' && placement">
        <p v-if="card.description" class="description">{{ card.description }}</p>
        <ButtonRow>
          <BaseButton
            v-if="matchStore.match.phase === 'play'"
            variant="primary"
            @click="matchStore.toggleActivated(placement.id)"
          >
            {{ placement.isActivated ? "Annuler l'activation" : 'Activer' }}
          </BaseButton>
          <BaseButton @click="handleMove">Déplacer</BaseButton>
          <BaseButton
            v-if="matchStore.canRemove(placement)"
            variant="danger"
            @click="matchStore.removePlacement(placement.id)"
          >
            Retirer
          </BaseButton>
        </ButtonRow>
      </template>
      <template v-else>
        <p class="hint" role="status">
          Choisissez une place sur la table. Si elle est occupée,
          {{
            matchStore.selection?.type === 'move'
              ? 'les deux cartes sont échangées'
              : 'la carte est remplacée'
          }}.
        </p>
        <BaseButton class="cancel" @click="matchStore.selection = null">Annuler</BaseButton>
      </template>
    </template>
  </BasePanel>
</template>

<style scoped>
.selection {
  min-height: 10.5rem;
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
