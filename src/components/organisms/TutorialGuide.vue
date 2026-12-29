<script setup lang="ts">
import { RouterLink } from 'vue-router'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import { TUTORIAL_STEPS, type TutorialStep } from '@/content/tutorial'

interface Props {
  /** Undefined once every step is finished. */
  step: TutorialStep | undefined
  index: number
  isDone: boolean
  isOnPage: boolean
}

defineProps<Props>()
const emit = defineEmits<{ next: []; restart: [] }>()
</script>

<template>
  <BasePanel class="guide" aria-label="Tutoriel">
    <progress
      aria-label="Progression"
      :value="index + (isDone ? 1 : 0)"
      :max="TUTORIAL_STEPS.length"
    />
    <template v-if="step">
      <div class="text" role="status">
        <h1>
          <span class="count">{{ index + 1 }}/{{ TUTORIAL_STEPS.length }}</span> {{ step.title }}
        </h1>
        <p v-if="isDone" class="tip"><strong>C'est fait !</strong> {{ step.tip }}</p>
        <p v-else-if="isOnPage">{{ step.task }}</p>
        <p v-else>Ouvrez l'onglet "{{ step.page === 'cards' ? 'Cartes' : 'Match' }}", en haut.</p>
      </div>
      <BaseButton :variant="isDone ? 'primary' : 'default'" @click="emit('next')">
        {{ isDone ? 'Continuer' : 'Passer' }}
      </BaseButton>
    </template>
    <template v-else>
      <div class="text" role="status">
        <h1>À vous de jouer</h1>
        <p>
          Vous savez tout faire. Pour tester à distance, créez une salle et envoyez son lien : la
          table, les dés, le journal et les cartes sont partagés en direct, et vous corrigez les
          cartes ensemble pendant la partie.
        </p>
        <p class="links">
          <RouterLink :to="{ name: 'multiplayer' }">Créer une salle</RouterLink>
          <RouterLink :to="{ name: 'match' }">Jouer en local</RouterLink>
        </p>
      </div>
      <ButtonRow>
        <BaseButton @click="emit('restart')">Refaire le tutoriel</BaseButton>
      </ButtonRow>
    </template>
  </BasePanel>
</template>

<style scoped>
.guide {
  position: sticky;
  z-index: 5;
  top: 0.4rem;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem 1.25rem;
  min-height: 6.4rem;
  margin-bottom: 0.75rem;
}

progress {
  grid-column: 1 / -1;
  width: 100%;
  height: 0.35rem;
  accent-color: var(--color-highlight);
}

.text {
  display: grid;
  gap: 0.2rem;
}

h1 {
  font-size: 1.25rem;
}

.count {
  color: var(--color-ink-soft);
}

.tip strong {
  color: #2f6b34;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

a {
  color: var(--color-blue);
  font-weight: 600;
}
</style>
