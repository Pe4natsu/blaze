<script setup lang="ts">
import type { Card } from '@/types/game'

import CardSummary from './CardSummary.vue'

interface Props {
  card: Card
  isSelected: boolean
}

defineProps<Props>()
</script>

<template>
  <button type="button" class="card" :aria-pressed="isSelected">
    <CardSummary :card="card" />
  </button>
</template>

<style scoped>
.card {
  display: grid;
  align-content: start;
  width: 100%;
  height: 100%;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius);
  background: #fff;
  cursor: pointer;
}

.card[draggable='true'] {
  cursor: grab;
}

.card:hover {
  border-color: var(--color-ink-soft);
}

.card[aria-pressed='true'] {
  border-color: var(--color-ink);
  box-shadow: 0 0 0 2px var(--color-ink);
}
</style>
