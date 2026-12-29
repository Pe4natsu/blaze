<script setup lang="ts">
interface Props {
  value: number
}

defineProps<Props>()
</script>

<template>
  <span class="die">{{ value }}</span>
</template>

<style scoped>
.die {
  display: grid;
  width: 2.6rem;
  height: 2.6rem;
  border: 1px solid var(--color-line);
  border-radius: 9px;
  background: linear-gradient(145deg, #fffef8, #ebe3cd);
  box-shadow:
    inset 0 -3px 4px rgb(110 95 55 / 28%),
    0 3px 4px rgb(10 20 30 / 30%);
  font: 600 1.45rem/1 var(--font-heading);
  place-items: center;
  animation: land 0.25s ease-out;
}

@keyframes land {
  from {
    transform: translateY(-0.6rem) rotate(-25deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .die {
    animation: none;
  }
}
</style>
