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
}

.red {
  color: var(--color-red);
}

.blue {
  color: var(--color-blue);
}

.score {
  min-width: 2.5rem;
  font: 600 2.4rem/1 var(--font-display);
  font-variant-numeric: tabular-nums;
  text-align: center;
}
</style>
