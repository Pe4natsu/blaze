<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import type { Placement, PlayerId } from '@/types/game'
import { hasGoalkeeper } from '@/utils/formation'
import { PLAYER_NAMES, TEAM_SIZE } from '@/utils/table'

interface Props {
  player: PlayerId
  team: Placement[]
  hasCards: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{ fill: []; clear: [] }>()

const status = computed(() => {
  const count = `${props.team.length}/${TEAM_SIZE} cartes placées`
  return hasGoalkeeper(props.team) ? count : `${count}, sans gardien`
})
</script>

<template>
  <div class="team">
    <p>
      <strong :class="player">{{ PLAYER_NAMES[player] }}</strong> {{ status }}
    </p>
    <ButtonRow>
      <BaseButton
        :aria-label="`Compléter ${PLAYER_NAMES[player]} au hasard`"
        :disabled="!hasCards || team.length === TEAM_SIZE"
        @click="emit('fill')"
      >
        Compléter au hasard
      </BaseButton>
      <BaseButton
        :aria-label="`Vider ${PLAYER_NAMES[player]}`"
        :disabled="team.length === 0"
        @click="emit('clear')"
      >
        Vider
      </BaseButton>
    </ButtonRow>
  </div>
</template>

<style scoped>
.team {
  display: grid;
  gap: 0.4rem;
}

.red {
  color: var(--color-red);
}

.blue {
  color: var(--color-blue);
}
</style>
