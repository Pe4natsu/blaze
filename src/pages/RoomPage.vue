<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import ErrorBoundary from '@/components/molecules/ErrorBoundary.vue'
import RoomBar from '@/components/molecules/RoomBar.vue'
import RoomPasswordForm from '@/components/organisms/RoomPasswordForm.vue'
import { useRoom } from '@/composables/useRoom'
import { useRoomGameStore } from '@/stores/roomGame'
import type { RoomStatus } from '@/types/room'

const route = useRoute()
const roomGame = useRoomGameStore()
// App.vue creates a new page for each room.
const roomId = String(route.params.roomId)
const { status, isHost, guestCount, submitPassword } = useRoom(roomId)

const STATUS_TEXTS: Record<RoomStatus, string> = {
  connecting: 'Connexion...',
  online: 'Connecté',
  waiting: "Salle introuvable, ou son créateur n'est pas connecté. Nouvel essai automatique...",
  offline: 'Connexion impossible. Nouvel essai automatique...',
  password: 'Mot de passe demandé',
  'wrong-password': 'Mot de passe demandé',
}

const statusText = computed(() => {
  if (!isHost.value) return STATUS_TEXTS[status.value]
  if (guestCount.value === 0) return "En attente d'un autre joueur"
  return `${guestCount.value + 1} joueurs connectés`
})
</script>

<template>
  <div>
    <RoomBar :room-id="roomId" :status="statusText" :is-online="status === 'online'" />
    <RoomPasswordForm
      v-if="status === 'password' || status === 'wrong-password'"
      :is-wrong="status === 'wrong-password'"
      @submit="submitPassword"
    />
    <!-- Changes made while disconnected would be lost, so the game is locked until then. -->
    <div v-else-if="roomGame.game" class="game" :inert="status !== 'online'">
      <ErrorBoundary :key="route.path">
        <RouterView />
      </ErrorBoundary>
    </div>
  </div>
</template>

<style scoped>
.game[inert] {
  opacity: 0.5;
}
</style>
