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
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-ink);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}

.button:hover:not(:disabled) {
  border-color: var(--color-ink-soft);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary {
  border-color: var(--color-ink);
  background: var(--color-ink);
  color: var(--color-surface);
}

.danger {
  color: var(--color-error);
}
</style>
