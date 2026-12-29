<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { computed, onUnmounted, ref } from 'vue'

import CardFace from '@/components/atoms/CardFace.vue'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'

interface Props {
  /** What releasing the card now would do. */
  action?: 'place' | 'remove'
}

defineProps<Props>()

const MAX_TILT = 12

const cardStore = useCardStore()
const matchStore = useMatchStore()

const pointer = ref({ x: 0, y: 0, tilt: 0 })
let latest = { x: 0, y: 0 }
let frame = 0

const card = computed(() => {
  const { selection, selectedPlacement } = matchStore
  if (!selection || selection.type === 'inspect' || !selection.isDragged) return undefined
  const cardId = selection.type === 'library' ? selection.cardId : selectedPlacement?.cardId
  return cardId === undefined ? undefined : cardStore.cardsById.get(cardId)
})

const style = computed(() => {
  const { x, y, tilt } = pointer.value
  return { translate: `${x}px ${y}px`, rotate: `${tilt}deg` }
})

useEventListener(document, 'dragstart', ({ clientX, clientY }) => {
  pointer.value = { x: clientX, y: clientY, tilt: 0 }
})

// dragover also fires while the pointer is still, so the card swings back once it stops.
useEventListener(document, ['dragenter', 'dragover'], ({ clientX, clientY }) => {
  latest = { x: clientX, y: clientY }
  // Drag events can arrive faster than the screen refreshes.
  frame ||= requestAnimationFrame(followPointer)
})

onUnmounted(() => cancelAnimationFrame(frame))

function followPointer() {
  frame = 0
  const swing = (latest.x - pointer.value.x) / 2
  pointer.value = { ...latest, tilt: Math.max(-MAX_TILT, Math.min(MAX_TILT, swing)) }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="card" class="preview" :style="style" aria-hidden="true">
      <div class="held" :class="action">
        <CardFace :card="card" :player="matchStore.selectedPlacement?.player" is-compact />
        <span v-if="action === 'remove'" class="tag">Retirer</span>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Only the tilt is eased: the card itself must stay under the pointer. */
.preview {
  position: fixed;
  z-index: 10;
  top: 0;
  left: 0;
  width: 0;
  pointer-events: none;
  transform-origin: 0 0;
  /* Moves the card without repainting the page behind it. */
  will-change: translate, rotate;
  transition: rotate 0.15s ease-out;
}

.held {
  position: relative;
  width: 5.6rem;
  margin: -3.9rem 0 0 -2.8rem;
  border-radius: 8px;
  box-shadow: 0 10px 14px rgb(28 37 35 / 45%);
  transition:
    scale 0.15s ease-out,
    opacity 0.15s ease-out;
  animation: lift 0.15s ease-out;
}

/* Shrinks to reveal the highlighted spot behind it. */
.held.place {
  outline: 4px solid var(--color-highlight);
  scale: 0.7;
}

.held.remove {
  opacity: 0.85;
  scale: 0.85;
}

.tag {
  position: absolute;
  inset: auto 0 -0.8rem;
  width: max-content;
  margin: 0 auto;
  padding: 0.1rem 0.6rem;
  border-radius: 1rem;
  background: var(--color-error);
  color: #fff;
  font-weight: 600;
}

@keyframes lift {
  from {
    scale: 0.8;
  }
}

@media (prefers-reduced-motion: reduce) {
  .preview,
  .held {
    transition: none;
    animation: none;
  }
}
</style>
