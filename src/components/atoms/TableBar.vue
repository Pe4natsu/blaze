<script setup lang="ts">
import type { BarId, PlayerId } from '@/types/game'
import { BAR_NAMES, PLAYER_NAMES } from '@/utils/table'

interface Props {
  player: PlayerId
  bar: BarId
  /** A dragged card would land on this bar. */
  isOver: boolean
}

defineProps<Props>()
</script>

<template>
  <div
    class="bar"
    :class="[player, { 'is-over': isOver }]"
    role="group"
    :aria-label="`${BAR_NAMES[bar]} ${PLAYER_NAMES[player]}`"
  >
    <h3>{{ BAR_NAMES[bar] }}</h3>
    <ul class="rod">
      <slot />
    </ul>
  </div>
</template>

<style scoped>
.bar {
  --steel: linear-gradient(
    90deg,
    #39434b,
    #8f9aa1 12%,
    #fff 34%,
    #d5dbde 48%,
    #87929a 76%,
    #333d45
  );

  position: relative;
  display: flex;
  flex-direction: column;
}

.red {
  --team: var(--color-red);
}

.blue {
  --team: var(--color-blue);
}

/* The rod runs through the frame and ends in a rubber grip. */
.bar::before,
.bar::after {
  position: absolute;
  top: 100%;
  left: 50%;
  width: 16px;
  height: 16px;
  background: var(--steel);
  translate: -50% 0;
  content: '';
}

.bar::after {
  top: calc(100% + 11px);
  width: 32px;
  height: 29px;
  border-radius: 5px 5px 10px 10px;
  background:
    linear-gradient(
      90deg,
      rgb(0 0 0 / 40%),
      rgb(255 255 255 / 28%) 32%,
      transparent 55%,
      rgb(0 0 0 / 42%)
    ),
    repeating-linear-gradient(0deg, transparent 0 4px, rgb(0 0 0 / 28%) 4px 6px), var(--team);
  box-shadow:
    0 0 0 1.5px rgb(246 240 225 / 55%),
    0 3px 4px rgb(0 0 0 / 45%);
}

h3 {
  padding: 0.35rem 0;
  border-bottom: 5px solid var(--team);
  background: var(--color-board);
  color: var(--color-surface);
  font-size: 1rem;
  font-weight: 500;
  text-align: center;
}

.rod {
  display: flex;
  flex: 0 0 42rem;
  min-height: 0;
  flex-direction: column;
  justify-content: center;
  padding: 0.4rem 0.25rem;
  background:
    var(--steel) center / 16px 100% no-repeat,
    var(--shade);

  --shade: linear-gradient(90deg, rgb(10 25 10 / 50%), transparent) calc(50% + 14px) 0 / 12px 100%
    no-repeat;
}

.is-over .rod {
  background:
    var(--steel) center / 16px 100% no-repeat,
    var(--shade),
    color-mix(in srgb, var(--color-highlight) 45%, transparent);
}

.is-over h3 {
  border-bottom-color: var(--color-highlight);
}

/* Goal areas, on the two outer bars. */
.bar:first-child .rod::before,
.bar:last-child .rod::before {
  position: absolute;
  z-index: -1;
  top: calc(50% + 18px);
  width: 51%;
  height: 12.5rem;
  border: 3px solid var(--color-chalk);
  translate: 0 -50%;
  content: '';
}

.bar:first-child .rod::before {
  left: 0;
  border-left: 0;
}

.bar:last-child .rod::before {
  right: 0;
  border-right: 0;
}
</style>
