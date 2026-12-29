<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'

import CardLibrary from '@/components/organisms/CardLibrary.vue'
import DicePanel from '@/components/organisms/DicePanel.vue'
import GameTable from '@/components/organisms/GameTable.vue'
import ScoreBoard from '@/components/organisms/ScoreBoard.vue'
import SelectionPanel from '@/components/organisms/SelectionPanel.vue'
import TeamsPanel from '@/components/organisms/TeamsPanel.vue'
import SidebarLayout from '@/components/templates/SidebarLayout.vue'
import { useMatchStore } from '@/stores/match'

const matchStore = useMatchStore()

onKeyStroke('Escape', () => {
  matchStore.selection = null
})
</script>

<template>
  <SidebarLayout side-label="Commandes du match">
    <template #top>
      <ScoreBoard />
    </template>
    <GameTable />
    <template #side>
      <SelectionPanel />
      <template v-if="matchStore.match.phase === 'setup'">
        <TeamsPanel />
        <CardLibrary />
      </template>
      <DicePanel v-else />
    </template>
  </SidebarLayout>
</template>
