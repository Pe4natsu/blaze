<script setup lang="ts">
interface Props {
  value: number
  /** Highest number of the die, used for the faces seen while it tumbles. */
  sides: number
  isRolling?: boolean
}

defineProps<Props>()

const HIDDEN_FACES = ['back', 'left', 'right', 'top', 'bottom']
</script>

<template>
  <span class="die" :class="{ 'is-rolling': isRolling }">
    <span class="cube">
      <span class="face">{{ value }}</span>
      <template v-if="isRolling">
        <span
          v-for="(face, index) in HIDDEN_FACES"
          :key="face"
          class="face hidden-face"
          :class="face"
          :data-number="((value + index) % sides) + 1"
          aria-hidden="true"
        />
      </template>
    </span>
  </span>
</template>

<style scoped>
.die {
  --size: 2.6rem;

  position: relative;
  width: var(--size);
  height: var(--size);
  perspective: 400px;
  pointer-events: none;
}

/* The shadow stays on the table while the cube is in the air. */
.die::before {
  position: absolute;
  inset: 0;
  border-radius: 9px;
  box-shadow: 0 3px 4px rgb(10 20 30 / 30%);
  content: '';
}

.cube,
.face {
  position: absolute;
  inset: 0;
  transform-origin: 50% 50% calc(var(--size) / -2);
}

.cube {
  transform-style: preserve-3d;
}

.face {
  display: grid;
  border: 1px solid var(--color-line);
  border-radius: 9px;
  background: linear-gradient(145deg, #fffef8, #ebe3cd);
  box-shadow: inset 0 -3px 4px rgb(110 95 55 / 28%);
  font: 600 1.45rem/1 var(--font-heading);
  place-items: center;
}

.hidden-face {
  visibility: hidden;
  border-radius: 5px;
  background: linear-gradient(145deg, #f1e9d3, #d8cdaf);
}

.hidden-face::after {
  content: attr(data-number);
}

.back {
  transform: rotateY(180deg);
}

.left {
  transform: rotateY(-90deg);
}

.right {
  transform: rotateY(90deg);
}

.top {
  transform: rotateX(90deg);
}

.bottom {
  transform: rotateX(-90deg);
}

/* Fading the cube itself would flatten its faces, so the fade is on the die. */
.is-rolling {
  animation: appear 0.15s var(--roll-delay, 0s) backwards;
}

.is-rolling .cube {
  animation: tumble var(--roll-duration) var(--roll-delay, 0s) backwards;
}

.is-rolling::before {
  animation: cast-shadow var(--roll-duration) var(--roll-delay, 0s) ease-in backwards;
}

.is-rolling .hidden-face {
  animation: show-face var(--roll-duration) var(--roll-delay, 0s);
}

@keyframes tumble {
  0% {
    transform: translate3d(-2.5rem, -2.5rem, 60px) rotateX(-620deg) rotateY(-540deg) rotateZ(-50deg);
    animation-timing-function: ease-in;
  }

  50% {
    transform: translate3d(-0.8rem, 0, 0) rotateX(-230deg) rotateY(-200deg) rotateZ(-25deg);
    animation-timing-function: ease-out;
  }

  68% {
    transform: translate3d(-0.3rem, -0.7rem, 25px) rotateX(-100deg) rotateY(-80deg) rotateZ(-12deg);
    animation-timing-function: ease-in;
  }

  86% {
    transform: translate3d(0, 0, 0) rotateX(-12deg) rotateY(-10deg) rotateZ(-6deg);
    animation-timing-function: ease-out;
  }

  100% {
    transform: translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
  }
}

@keyframes appear {
  from {
    opacity: 0;
  }
}

@keyframes cast-shadow {
  from {
    opacity: 0;
  }
}

@keyframes show-face {
  from,
  to {
    visibility: visible;
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-rolling,
  .is-rolling .cube,
  .is-rolling::before,
  .is-rolling .hidden-face {
    animation: none;
  }
}
</style>
