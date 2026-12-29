<script setup lang="ts">
import { computed } from 'vue'

import CardFace from '@/components/atoms/CardFace.vue'
import type { Card, Position } from '@/types/game'
import { prepareDrag } from '@/utils/drag'
import { BAR_NAMES, PLAYER_NAMES } from '@/utils/table'

interface Props {
  position: Position
  card?: Card
  isDroppable: boolean
  isSelected: boolean
  isDragged: boolean
  /** The dragged card would land here. */
  isOver: boolean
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
  prepareDrag(event, label.value)
  emit('grab')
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
          'is-over': isOver,
          'is-selected': isSelected,
          'is-dragged': isDragged,
        },
      ]"
      :aria-label="label"
      :aria-pressed="card ? isSelected : undefined"
      :disabled="!card && !isDroppable"
      :draggable="card !== undefined"
      @click="handleClick"
      @dragstart="handleDragStart"
      @dragend="emit('release')"
    >
      <CardFace
        v-if="card"
        :key="card.id"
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

/* A collar clamped on the rod. TableBar provides the team colour. */
.spot {
  width: 1.75rem;
  height: 1.05rem;
  padding: 0;
  border: 1.5px solid var(--color-surface);
  border-radius: 5px;
  background:
    linear-gradient(
      90deg,
      rgb(0 0 0 / 38%),
      rgb(255 255 255 / 30%) 34%,
      transparent 58%,
      rgb(0 0 0 / 38%)
    ),
    var(--team);
  box-shadow: 0 2px 3px rgb(10 25 10 / 50%);
}

.spot.is-droppable {
  width: 92%;
  height: 1.7rem;
  border: 2px dashed var(--color-control);
  border-radius: var(--radius);
  background: rgb(255 253 246 / 40%);
  box-shadow: none;
  cursor: pointer;
}

.spot,
.token {
  transition:
    scale 0.12s ease-out,
    translate 0.12s ease-out,
    opacity 0.12s ease-out;
}

.spot.is-over {
  border: 2px solid var(--color-ink);
  background: var(--color-highlight);
  scale: 1.08 1.2;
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

.token:hover {
  translate: 0 -2px;
}

.face {
  height: 100%;
  aspect-ratio: auto;
  animation: land 0.2s ease-out;
}

.token.is-droppable {
  outline: 2px dashed var(--color-control);
}

.token.is-selected {
  box-shadow: 0 0 0 2px var(--color-ink);
  outline: 3px solid var(--color-highlight);
  outline-offset: 2px;
}

.token.is-over {
  outline: 5px solid var(--color-highlight);
  outline-offset: 0;
}

.token.is-dragged {
  box-shadow: none;
  outline: 2px dashed var(--color-ink);
  outline-offset: -2px;
  opacity: 0.35;
}

@keyframes land {
  from {
    opacity: 0;
    scale: 1.25;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spot,
  .token {
    transition: none;
  }

  .face {
    animation: none;
  }
}
</style>
