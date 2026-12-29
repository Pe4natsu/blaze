<script setup lang="ts">
import BaseButton from '@/components/atoms/BaseButton.vue'
import type { PlayerId } from '@/types/game'
import { PLAYER_NAMES } from '@/utils/table'

interface Props {
  player: PlayerId
  score: number
}

defineProps<Props>()

const emit = defineEmits<{ change: [delta: number] }>()
</script>

<template>
  <div class="counter" :class="player">
    <h2>{{ PLAYER_NAMES[player] }}</h2>
    <BaseButton
      :aria-label="`Retirer un but à ${PLAYER_NAMES[player]}`"
      :disabled="score === 0"
      @click="emit('change', -1)"
    >
      -
    </BaseButton>
    <output class="score" :aria-label="`Score de ${PLAYER_NAMES[player]}`">{{ score }}</output>
    <BaseButton :aria-label="`Ajouter un but à ${PLAYER_NAMES[player]}`" @click="emit('change', 1)">
      +
    </BaseButton>
  </div>
</template>

<style scoped>
.counter {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  color: var(--color-control);
}

.red {
  background: var(--paper) var(--color-red);
}

.blue {
  background: var(--paper) var(--color-blue);
}

/* A flip-over number tile. */
.score {
  min-width: 3rem;
  padding: 0.05rem 0.4rem;
  border-radius: 5px;
  background: linear-gradient(#fffdf6 49%, #cfc7b1 49% 51%, #f1ead8 51%);
  box-shadow: 0 2px 3px rgb(10 20 30 / 40%);
  color: var(--color-ink);
  font: 600 2.1rem/1.35 var(--font-heading);
  font-variant-numeric: tabular-nums;
  text-align: center;
}
</style>
