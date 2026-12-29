<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import DieFace from '@/components/atoms/DieFace.vue'
import DiceSettingsFields from '@/components/molecules/DiceSettingsFields.vue'
import { useMatchStore } from '@/stores/match'
import { sumDice } from '@/utils/dice'

const matchStore = useMatchStore()

// Dice rolled before this panel was opened are shown without rolling again.
const savedRollCount = matchStore.match.rollCount
const isNewRoll = computed(() => matchStore.match.rollCount !== savedRollCount)
</script>

<template>
  <BasePanel aria-label="Dés">
    <DiceSettingsFields v-model="matchStore.match.dice" />
    <BaseButton data-tutorial="roll" variant="primary" @click="matchStore.roll">
      {{ matchStore.match.roll.length === 0 ? 'Lancer les dés' : 'Relancer les dés' }}
    </BaseButton>
    <div class="result" role="status" :style="{ '--last-die': matchStore.match.roll.length - 1 }">
      <template v-if="matchStore.match.roll.length > 0">
        <DieFace
          v-for="(die, index) in matchStore.match.roll"
          :key="`${matchStore.match.rollCount}-${index}`"
          :value="die"
          :sides="matchStore.match.dice.sides"
          :is-rolling="isNewRoll"
          :style="{ '--roll-delay': `calc(var(--roll-stagger) * ${index})` }"
        />
        <span :key="matchStore.match.rollCount" class="total" :class="{ 'is-rolling': isNewRoll }">
          Total {{ sumDice(matchStore.match.roll) }}
        </span>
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

/* The total waits for the last die to land. */
.total.is-rolling {
  animation: reveal 0.2s calc(var(--roll-duration) + var(--roll-stagger) * var(--last-die)) ease-out
    backwards;
}

@keyframes reveal {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
}

@media (prefers-reduced-motion: reduce) {
  .total.is-rolling {
    animation: none;
  }
}
</style>
