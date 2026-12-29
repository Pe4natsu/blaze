<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import ScoreCounter from '@/components/molecules/ScoreCounter.vue'
import { useMatchStore } from '@/stores/match'
import { PLAYER_NAMES } from '@/utils/table'

const matchStore = useMatchStore()

const status = computed(() => {
  const { phase, turn, activePlayer } = matchStore.match
  if (phase === 'setup') return 'Placez vos équipes'
  return `Tour ${turn} : à ${PLAYER_NAMES[activePlayer]} de jouer`
})

function handleNewMatch() {
  if (
    window.confirm(
      'Remettre le score, les tours et le journal à zéro ? Les deux équipes restent sur la table.',
    )
  ) {
    matchStore.resetMatch()
  }
}
</script>

<template>
  <BasePanel class="scoreboard" aria-label="Score">
    <ScoreCounter
      player="red"
      :score="matchStore.match.score.red"
      @change="matchStore.changeScore('red', $event)"
    />
    <div class="center">
      <p class="status" role="status">{{ status }}</p>
      <ButtonRow>
        <BaseButton
          v-if="matchStore.match.phase === 'setup'"
          data-tutorial="start-match"
          variant="primary"
          :disabled="!matchStore.areTeamsReady"
          @click="matchStore.startPlay"
        >
          {{ matchStore.match.turn === 0 ? 'Commencer le match' : 'Reprendre le match' }}
        </BaseButton>
        <template v-else>
          <BaseButton data-tutorial="end-turn" variant="primary" @click="matchStore.endTurn"
            >Fin du tour</BaseButton
          >
          <BaseButton data-tutorial="edit-teams" @click="matchStore.editTeams"
            >Modifier les équipes</BaseButton
          >
        </template>
        <BaseButton
          v-if="matchStore.match.turn > 0"
          data-tutorial="new-match"
          @click="handleNewMatch"
          >Nouveau match</BaseButton
        >
      </ButtonRow>
    </div>
    <ScoreCounter
      player="blue"
      :score="matchStore.match.score.blue"
      @change="matchStore.changeScore('blue', $event)"
    />
  </BasePanel>
</template>

<style scoped>
.scoreboard {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding: 0.45rem 0.55rem;
}

.center {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  min-width: 16rem;
  gap: 0.5rem 1rem;
}

.status {
  font: 500 1.12rem/1.2 var(--font-heading);
}
</style>
