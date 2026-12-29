<script setup lang="ts">
import type { Card, PlayerId } from '@/types/game'
import { getSilhouettePath } from '@/utils/silhouettes'

interface Props {
  card: Card
  /** Colours the frame. Cards outside a team are neutral. */
  player?: PlayerId
  /** Hides the effect where the text would be too small to read. */
  isCompact?: boolean
  isActivated?: boolean
}

defineProps<Props>()
</script>

<template>
  <span class="face" :class="[player, { 'is-activated': isActivated }]">
    <span class="name">{{ card.name || 'Carte sans nom' }}</span>
    <span class="art">
      <svg viewBox="0 0 100 100" aria-hidden="true"><path :d="getSilhouettePath(card)" /></svg>
    </span>
    <span v-if="!isCompact" class="effect" :class="{ 'is-empty': !card.effect }">
      {{ card.effect || "Pas encore d'effet." }}
    </span>
  </span>
</template>

<style scoped>
.face {
  --frame: var(--color-neutral);

  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  min-width: 0;
  aspect-ratio: 5 / 7;
  padding: 5px;
  border-radius: 8px;
  background: var(--frame);
  box-shadow: 0 2px 4px rgb(28 37 35 / 40%);
}

.red {
  --frame: var(--color-red);
}

.blue {
  --frame: var(--color-blue);
}

.name,
.effect {
  flex-shrink: 0;
  border-radius: 3px;
  background: var(--color-surface);
  color: var(--color-ink);
}

.name {
  overflow: hidden;
  padding: 0 0.2rem;
  font: 600 0.9rem/1.25 var(--font-display);
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The drawing takes the space left by the text without ever stretching the card. */
.art {
  contain: size;
  flex: 1;
  min-height: 0;
  padding: 0.15rem;
  border-radius: 3px;
  background: radial-gradient(
    circle at 50% 40%,
    var(--color-surface),
    color-mix(in srgb, var(--frame) 45%, var(--color-surface))
  );
  color: color-mix(in srgb, var(--frame) 35%, var(--color-ink));
}

.art:not(:last-child) {
  min-height: 4.5rem;
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentcolor;
}

.effect {
  min-height: 3.1rem;
  padding: 0.25rem 0.35rem;
  overflow-wrap: anywhere;
  font-size: 0.8rem;
  line-height: 1.3;
  text-align: left;
  white-space: pre-line;
}

.effect.is-empty {
  color: var(--color-ink-soft);
  font-style: italic;
}

.is-activated {
  --frame: var(--color-ink-soft);
}

.is-activated .name {
  text-decoration: line-through;
}

.is-activated .art {
  opacity: 0.6;
}
</style>
