<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import DieFace from '@/components/atoms/DieFace.vue'
import DiceSettingsFields from '@/components/molecules/DiceSettingsFields.vue'
import { useMatchStore } from '@/stores/match'
import { sumDice } from '@/utils/dice'

const matchStore = useMatchStore()

// Changes the dice keys so the animation plays even when the same numbers come up twice.
const rollCount = ref(0)

function handleRoll() {
  matchStore.roll()
  rollCount.value++
}
</script>

<template>
  <BasePanel aria-label="Dés">
    <DiceSettingsFields v-model="matchStore.match.dice" />
    <BaseButton variant="primary" @click="handleRoll">
      {{ matchStore.match.roll.length === 0 ? 'Lancer les dés' : 'Relancer les dés' }}
    </BaseButton>
    <div class="result" role="status">
      <template v-if="matchStore.match.roll.length > 0">
        <DieFace
          v-for="(die, index) in matchStore.match.roll"
          :key="`${rollCount}-${index}`"
          :value="die"
        />
        <span class="total">Total {{ sumDice(matchStore.match.roll) }}</span>
      </template>
    </div>
  </BasePanel>
</template>

<style scoped>
.result {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.6rem;
}

.total {
  margin-left: 0.3rem;
  font: 500 1.2rem/1 var(--font-heading);
}
</style>
