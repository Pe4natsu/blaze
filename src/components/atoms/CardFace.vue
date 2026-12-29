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
  <span class="face" :class="[player, { 'is-compact': isCompact, 'is-activated': isActivated }]">
    <span class="art">
      <svg viewBox="0 0 100 100" aria-hidden="true"><path :d="getSilhouettePath(card)" /></svg>
    </span>
    <span class="name">{{ card.name || 'Carte sans nom' }}</span>
    <span v-if="!isCompact" class="effect" :class="{ 'is-empty': !card.effect }">
      {{ card.effect || "Pas encore d'effet." }}
    </span>
  </span>
</template>

<style scoped>
/* A printed shield: a cream paper edge around flat ink. */
.face {
  --ink: var(--color-gold);
  --print: #35270d;
  --shield: polygon(
    0 9px,
    22% 5px,
    50% 0,
    78% 5px,
    100% 9px,
    100% calc(100% - 13px),
    50% 100%,
    0 calc(100% - 13px)
  );

  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  aspect-ratio: 5 / 7;
  padding: 10px 7px 21px;
  color: var(--print);
  filter: drop-shadow(0 2px 0 #a89e84) drop-shadow(0 4px 3px rgb(10 20 30 / 40%));
}

.face.is-compact {
  padding-bottom: 14px;
}

.face::before,
.face::after {
  position: absolute;
  z-index: -1;
  inset: 0;
  clip-path: var(--shield);
  background: var(--color-surface);
  content: '';
}

.face::after {
  inset: 4px;
  background:
    var(--paper),
    repeating-conic-gradient(
      at 50% 45%,
      rgb(255 255 255 / 11%) 0 11.25deg,
      transparent 11.25deg 22.5deg
    ),
    var(--ink);
}

.red,
.blue,
.is-activated {
  --print: #fdf3d9;
}

.red {
  --ink: var(--color-red);
}

.blue {
  --ink: var(--color-blue);
}

.is-activated {
  --ink: #66707a;
}

/* The drawing takes the space left by the text without ever stretching the card. */
.art {
  contain: size;
  flex: 1;
  min-height: 0;
}

.face:not(.is-compact) .art {
  min-height: 4.5rem;
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentcolor;
}

.name {
  flex-shrink: 0;
  overflow: hidden;
  font: 600 1.05rem/1.25 var(--font-display);
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.is-compact .name {
  font-size: 0.95rem;
}

.effect {
  flex-shrink: 0;
  min-height: 3.1rem;
  margin: 3px 3px 0;
  padding: 0.25rem 0.35rem;
  border-radius: 4px;
  background: var(--color-control);
  color: var(--color-ink);
  overflow-wrap: anywhere;
  font-size: 0.8rem;
  line-height: 1.3;
  text-align: center;
  white-space: pre-line;
}

.effect.is-empty {
  color: var(--color-ink-soft);
  font-style: italic;
}

.is-activated .name {
  text-decoration: line-through;
}

.is-activated .art {
  opacity: 0.6;
}
</style>
