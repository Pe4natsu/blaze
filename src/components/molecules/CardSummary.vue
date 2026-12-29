<script setup lang="ts">
import type { Card } from '@/types/game'

interface Props {
  card: Card
}

defineProps<Props>()
</script>

<template>
  <span class="summary">
    <span class="name">{{ card.name || 'Carte sans nom' }}</span>
    <span class="effect">{{ card.effect || "Pas encore d'effet." }}</span>
  </span>
</template>

<style scoped>
.summary {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
  text-align: left;
}

.name {
  min-width: 0;
  overflow-wrap: anywhere;
  font: 600 1.1rem/1.2 var(--font-display);
}

.effect {
  overflow-wrap: anywhere;
  color: var(--color-ink-soft);
  font-size: 0.87rem;
}
</style>
