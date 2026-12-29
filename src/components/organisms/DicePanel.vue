<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import DieFace from '@/components/atoms/DieFace.vue'
import DiceSettingsFields from '@/components/molecules/DiceSettingsFields.vue'
import { useMatchStore } from '@/stores/match'
import { sumDice } from '@/utils/dice'

const matchStore = useMatchStore()

// Changes the keys so the animation plays on every roll, even when the same numbers come up twice.
// At 0 the dice come from a saved match, so they are shown without rolling.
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
    <div class="result" role="status" :style="{ '--last-die': matchStore.match.roll.length - 1 }">
      <template v-if="matchStore.match.roll.length > 0">
        <DieFace
          v-for="(die, index) in matchStore.match.roll"
          :key="`${rollCount}-${index}`"
          :value="die"
          :sides="matchStore.match.dice.sides"
          :is-rolling="rollCount > 0"
          :style="{ '--roll-delay': `calc(var(--roll-stagger) * ${index})` }"
        />
        <span :key="rollCount" class="total" :class="{ 'is-rolling': rollCount > 0 }">
          Total {{ sumDice(matchStore.match.roll) }}
        </span>
      </template>
    </div>
  </BasePanel>
</template>

<style scoped>
.result {
  --roll-duration: 0.9s;
  --roll-stagger: 0.08s;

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
