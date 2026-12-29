<script setup lang="ts">
interface Props {
  variant?: 'default' | 'primary' | 'danger'
}

withDefaults(defineProps<Props>(), { variant: 'default' })
</script>

<template>
  <button type="button" class="button" :class="variant"><slot /></button>
</template>

<style scoped>
.button {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--color-line);
  border-bottom-width: 3px;
  border-radius: var(--radius);
  background: var(--color-control);
  color: var(--color-ink);
  font: 500 0.95rem/1.5 var(--font-heading);
  white-space: nowrap;
  cursor: pointer;
}

.button:hover:not(:disabled) {
  border-color: var(--color-ink-soft);
}

.button:active:not(:disabled) {
  translate: 0 1px;
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary {
  border-color: #a87a14;
  background: var(--color-highlight);
}

.danger {
  color: var(--color-error);
}
</style>
