<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import ErrorBoundary from '@/components/molecules/ErrorBoundary.vue'
import TutorialGuide from '@/components/organisms/TutorialGuide.vue'
import { useTutorial } from '@/composables/useTutorial'
import { useMatchStore } from '@/stores/match'

const route = useRoute()
const matchStore = useMatchStore()
const { index, step, isDone, isOnPage, target, restart, next } = useTutorial()

// A style rule can point at any part of the app without changing its components. A focused element
// keeps its focus ring.
const highlight = computed(() =>
  target.value
    ? `:is(${target.value}):not(:focus-visible) { animation: tutorial-glow var(--tutorial-pulse); }`
    : '',
)

/** Scrolls only when nothing to use is visible, and never under a card being dragged. */
function showTarget() {
  const { selection } = matchStore
  if (!target.value || (selection && 'isDragged' in selection)) return
  const elements = [...document.querySelectorAll(target.value)]
  const guideBottom = document.querySelector('.guide')?.getBoundingClientRect().bottom ?? 0
  const isVisible = elements.some((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return top >= guideBottom && bottom <= window.innerHeight
  })
  if (isVisible || !elements[0]) return
  // Going down stops as early as possible, so the table stays in view above the list of cards.
  const isBelow = elements[0].getBoundingClientRect().top >= guideBottom
  elements[0].scrollIntoView?.({ block: isBelow ? 'end' : 'center' })
}

onMounted(showTarget)
watch(target, showTarget, { flush: 'post' })
</script>

<template>
  <div class="tutorial">
    <component :is="'style'">{{ highlight }}</component>
    <TutorialGuide
      :step="step"
      :index="index"
      :is-done="isDone"
      :is-on-page="isOnPage"
      @next="next"
      @restart="restart"
    />
    <ErrorBoundary :key="route.path">
      <RouterView />
    </ErrorBoundary>
  </div>
</template>

<style scoped>
/* Keeps the sticky side column below the guide. */
.tutorial {
  --side-top: 7.8rem;
}
</style>

<!-- Not scoped, because what glows belongs to other components. -->
<style>
:root {
  --tutorial-pulse: 0.7s ease-in-out infinite alternate;
}

/* Set in the animation, which wins over the outlines and shadows of the components. */
@keyframes tutorial-glow {
  from {
    box-shadow:
      0 0 0 3px #fff,
      0 0 10px 8px rgb(255 74 0 / 55%);
    outline: 5px solid #ff4a00;
    outline-offset: 3px;
  }

  to {
    box-shadow:
      0 0 0 3px #fff,
      0 0 26px 16px rgb(255 74 0 / 95%);
    outline: 5px solid #ff7a1a;
    outline-offset: 3px;
    scale: 1.04;
  }
}

/* Leaves the glow in view when the page scrolls down to a card. */
.tutorial [aria-label='Bibliothèque de cartes'] li * {
  scroll-margin-bottom: 1.5rem;
}

/* Room for the glow, which this scrolling list would cut off. */
.tutorial [aria-label='Bibliothèque de cartes'] ul {
  gap: 1rem;
  padding: 0.9rem;
}

/* Keeps the label of a field readable, above the glow of its control. */
.tutorial .field {
  isolation: isolate;
}

.tutorial .field > :is(input, textarea, select) {
  position: relative;
  z-index: -1;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --tutorial-pulse: 1ms forwards;
  }
}
</style>
