<script setup lang="ts">
interface Props {
  sideLabel: string
  /** On narrow screens, stacks the side column above the main content instead of below it. */
  isSideFirst?: boolean
}

withDefaults(defineProps<Props>(), { isSideFirst: false })
</script>

<template>
  <slot name="top" />
  <div class="layout" :class="{ 'is-side-first': isSideFirst }">
    <slot />
    <aside class="side" :aria-label="sideLabel">
      <slot name="side" />
    </aside>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem;
  gap: 0.75rem;
  align-items: start;
  margin-top: 0.75rem;
}

.side {
  position: sticky;
  top: 0.75rem;
  display: grid;
  gap: 0.75rem;
  min-width: 0;
}

@media (max-width: 1050px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .side {
    position: static;
  }

  .is-side-first .side {
    order: -1;
  }
}
</style>
