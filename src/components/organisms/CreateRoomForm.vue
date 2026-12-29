<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import FormField from '@/components/molecules/FormField.vue'
import { useCardStore } from '@/stores/cards'
import { createMatch } from '@/utils/formation'
import { createRoomId, saveRoom } from '@/utils/roomStorage'

const router = useRouter()
const cardStore = useCardStore()

const password = ref('')

function handleSubmit() {
  const roomId = createRoomId()
  const game = { match: createMatch(), cards: cardStore.cards, log: [] }
  saveRoom(roomId, { password: password.value, game })
  router.push({ name: 'room-match', params: { roomId } })
}
</script>

<template>
  <BasePanel>
    <h2>Créer une salle</h2>
    <p>La salle commence avec une copie de vos cartes. Gardez-la ouverte pendant la partie.</p>
    <form @submit.prevent="handleSubmit">
      <FormField label="Mot de passe (facultatif)">
        <BaseInput v-model="password" type="password" autocomplete="off" />
      </FormField>
      <BaseButton variant="primary" type="submit">Créer la salle</BaseButton>
    </form>
  </BasePanel>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.75rem;
}
</style>
