<script setup lang="ts">
interface Props {
  label: string
}

defineProps<Props>()
</script>

<template>
  <label class="field">
    {{ label }}
    <slot />
  </label>
</template>

<style scoped>
.field {
  display: grid;
  gap: 0.25rem;
  font-weight: 500;
}
</style>
