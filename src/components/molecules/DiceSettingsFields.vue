<script setup lang="ts">
import BaseSelect from '@/components/atoms/BaseSelect.vue'
import type { DiceSettings } from '@/types/game'
import { DICE_COUNTS, DICE_SIDES } from '@/utils/dice'

import FormField from './FormField.vue'

const settings = defineModel<DiceSettings>({ required: true })

const COUNT_OPTIONS = DICE_COUNTS.map((value) => ({ value, label: String(value) }))
const SIDES_OPTIONS = DICE_SIDES.map((value) => ({ value, label: String(value) }))

function update(changes: Partial<DiceSettings>) {
  settings.value = { ...settings.value, ...changes }
}
</script>

<template>
  <div class="settings">
    <FormField label="Nombre de dés">
      <BaseSelect
        :model-value="settings.count"
        :options="COUNT_OPTIONS"
        @update:model-value="update({ count: $event })"
      />
    </FormField>
    <FormField label="Faces">
      <BaseSelect
        :model-value="settings.sides"
        :options="SIDES_OPTIONS"
        @update:model-value="update({ sides: $event })"
      />
    </FormField>
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
  font-size: 0.87rem;
}
</style>
