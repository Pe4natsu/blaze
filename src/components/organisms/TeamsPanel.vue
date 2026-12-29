<script setup lang="ts">
import BasePanel from '@/components/atoms/BasePanel.vue'
import TeamStatus from '@/components/molecules/TeamStatus.vue'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'
import { PLAYER_IDS } from '@/types/game'

const cardStore = useCardStore()
const matchStore = useMatchStore()
</script>

<template>
  <BasePanel class="teams" aria-label="Équipes">
    <TeamStatus
      v-for="player in PLAYER_IDS"
      :key="player"
      :player="player"
      :team="matchStore.getTeam(player)"
      :has-cards="cardStore.cards.length > 0"
      @fill="matchStore.fillTeam(player)"
      @clear="matchStore.clearTeam(player)"
    />
  </BasePanel>
</template>

<style scoped>
.teams {
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
}
</style>
