<script setup lang="ts">
import CardFace from '@/components/atoms/CardFace.vue'
import type { Card } from '@/types/game'

interface Props {
  card: Card
  isSelected: boolean
}

defineProps<Props>()
</script>

<template>
  <button type="button" class="card" :aria-pressed="isSelected">
    <CardFace class="face" :card="card" />
  </button>
</template>

<style scoped>
.card {
  display: grid;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: none;
  cursor: pointer;
  transition: translate 0.15s ease-out;
}

/* Fills the row when another card in it has a longer effect. */
.face {
  align-self: stretch;
}

.card[draggable='true'] {
  cursor: grab;
}

.card:hover {
  translate: 0 -3px;
}

.card[aria-pressed='true'] {
  box-shadow: 0 0 0 2px var(--color-ink);
  outline: 3px solid var(--color-highlight);
  outline-offset: 2px;
}
</style>
