<script setup lang="ts">
import { computed } from 'vue'

import CardFace from '@/components/atoms/CardFace.vue'
import type { Card, Position } from '@/types/game'
import { BAR_NAMES, PLAYER_NAMES } from '@/utils/table'

interface Props {
  position: Position
  card?: Card
  isDroppable: boolean
  isSelected: boolean
  isActivated: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{ select: []; drop: []; grab: []; release: [] }>()

const label = computed(() => {
  const { player, bar, slot } = props.position
  const spot = `${BAR_NAMES[bar]} ${PLAYER_NAMES[player]}, place ${slot + 1}`
  if (!props.card) return `${spot} : vide`
  return `${spot} : ${props.card.name}${props.isActivated ? ', activée' : ''}`
})

function handleClick() {
  if (props.isDroppable) emit('drop')
  else emit('select')
}

function handleDragStart(event: DragEvent) {
  // Firefox only starts a drag when it carries data.
  event.dataTransfer?.setData('text/plain', label.value)
  emit('grab')
}

function handleDragOver(event: DragEvent) {
  if (props.isDroppable) event.preventDefault()
}
</script>

<template>
  <li class="slot" :class="{ 'has-card': card }">
    <button
      type="button"
      :class="[
        card ? 'token' : 'spot',
        {
          'is-droppable': isDroppable,
          'is-selected': isSelected,
        },
      ]"
      :aria-label="label"
      :aria-pressed="card ? isSelected : undefined"
      :disabled="!card && !isDroppable"
      :draggable="card !== undefined"
      @click="handleClick"
      @dragstart="handleDragStart"
      @dragover="handleDragOver"
      @drop.prevent="emit('drop')"
      @dragend="emit('release')"
    >
      <CardFace
        v-if="card"
        class="face"
        :card="card"
        :player="position.player"
        :is-activated="isActivated"
        is-compact
      />
    </button>
  </li>
</template>

<style scoped>
.slot {
  display: grid;
  flex: 0 0 1.9rem;
  place-items: center;
}

/* Cards get shorter when a bar is crowded, so all 10 players always fit. */
.slot.has-card {
  flex: 0 1 8rem;
  min-height: 0;
  padding: 0.1rem 0;
}

.spot {
  width: 1.2rem;
  height: 1.2rem;
  padding: 0;
  border: 2px solid rgb(28 37 35 / 35%);
  border-radius: 50%;
  background: var(--color-field);
}

.spot.is-droppable {
  width: 92%;
  height: 1.7rem;
  border: 2px dashed var(--color-ink);
  border-radius: var(--radius);
  background: var(--color-field-line);
  cursor: pointer;
}

.token {
  width: min(100%, 5.6rem);
  height: 100%;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: none;
  cursor: grab;
}

.face {
  height: 100%;
  aspect-ratio: auto;
}

.token.is-droppable {
  outline: 2px dashed #fff;
  outline-offset: -2px;
}

.token.is-selected {
  box-shadow: 0 0 0 2px #fff;
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}
</style>
