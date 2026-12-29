<script setup lang="ts">
import { computed } from 'vue'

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
  <li class="slot">
    <button
      type="button"
      :class="[
        card ? ['token', position.player] : 'spot',
        {
          'is-droppable': isDroppable,
          'is-selected': isSelected,
          'is-activated': isActivated,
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
      <template v-if="card">
        <span class="name">{{ card.name || 'Carte sans nom' }}</span>
      </template>
    </button>
  </li>
</template>

<style scoped>
.slot {
  display: grid;
  height: 3.2rem;
  place-items: center;
}

.spot {
  width: 1.4rem;
  height: 1.4rem;
  padding: 0;
  border: 2px solid rgb(28 37 35 / 35%);
  border-radius: 50%;
  background: var(--color-field);
}

.spot.is-droppable {
  width: 92%;
  height: 2.4rem;
  border: 2px dashed var(--color-ink);
  border-radius: var(--radius);
  background: var(--color-field-line);
  cursor: pointer;
}

.token {
  display: grid;
  align-content: center;
  width: 100%;
  height: 2.8rem;
  padding: 0 0.4rem;
  border: 2px solid transparent;
  border-radius: var(--radius);
  color: #fff;
  font-family: var(--font-display);
  line-height: 1.15;
  text-align: center;
  cursor: grab;
}

.red {
  background: var(--color-red);
}

.blue {
  background: var(--color-blue);
}

.name {
  overflow: hidden;
  font-size: 1.05rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.token.is-droppable {
  border: 2px dashed #fff;
}

.token.is-activated {
  background: var(--color-ink-soft);
}

.token.is-activated .name {
  text-decoration: line-through;
}

.token.is-selected {
  border: 2px solid #fff;
  outline: 3px solid var(--color-ink);
}
</style>
