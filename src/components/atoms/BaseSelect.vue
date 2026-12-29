<script setup lang="ts" generic="T extends string | number">
interface Props {
  options: { value: T; label: string }[]
}

defineProps<Props>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <select v-model="model" class="control">
    <option v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>
