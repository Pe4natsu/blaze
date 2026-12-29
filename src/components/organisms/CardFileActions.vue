<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import { useCardStore } from '@/stores/cards'
import type { Card } from '@/types/game'
import { CardFileError, downloadCards, parseCardFile } from '@/utils/cardFile'
import { SAMPLE_CARDS } from '@/utils/sampleCards'

const emit = defineEmits<{ replaced: [] }>()

const cardStore = useCardStore()
const fileInput = useTemplateRef<HTMLInputElement>('file-input')
const errorMessage = ref('')

function replaceCards(cards: Card[], source: string) {
  const question = `Remplacer les cartes actuelles (${cardStore.cards.length}) par celles de ${source} (${cards.length}) ? Les cartes qui n'existent plus seront retirées de la table.`
  if (!window.confirm(question)) return
  cardStore.replaceCards(cards)
  emit('replaced')
}

function handleRestore() {
  replaceCards(structuredClone(SAMPLE_CARDS), "la série d'exemples")
}

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  errorMessage.value = ''
  try {
    replaceCards(parseCardFile(await file.text()), file.name)
  } catch (err) {
    errorMessage.value =
      err instanceof CardFileError ? err.message : 'Ce fichier est illisible. Réessayez.'
  } finally {
    // Lets the same file be chosen again after it has been fixed.
    input.value = ''
  }
}
</script>

<template>
  <div class="actions">
    <ButtonRow>
      <BaseButton data-tutorial="save-cards" @click="downloadCards(cardStore.cards)"
        >Enregistrer dans un fichier</BaseButton
      >
      <BaseButton @click="fileInput?.click()">Charger un fichier</BaseButton>
      <BaseButton @click="handleRestore">Rétablir les exemples</BaseButton>
      <input
        ref="file-input"
        type="file"
        accept=".json,application/json"
        aria-label="Fichier de cartes"
        hidden
        @change="handleFileChange"
      />
    </ButtonRow>
    <p v-if="errorMessage" class="error" role="alert">Cartes non chargées. {{ errorMessage }}</p>
  </div>
</template>

<style scoped>
.actions {
  display: grid;
  gap: 0.5rem;
}

.error {
  color: var(--color-error);
}
</style>
