<template>
  <section class="panel"><slot /></section>
</template>

<style scoped>
.panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 0.75rem;
  padding: 0.9rem;
  border-radius: 9px;
  background: var(--paper) var(--color-surface);
  box-shadow:
    0 4px 0 #bdb399,
    0 9px 14px rgb(10 20 30 / 35%);
}
</style>
