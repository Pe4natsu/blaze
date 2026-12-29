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
  border: 2px solid var(--color-ink);
  border-radius: 8px;
  background: #fff;
  font: 600 1.5rem/1 var(--font-display);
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
