<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import FormField from '@/components/molecules/FormField.vue'
import { parseRoomId } from '@/utils/roomStorage'

const router = useRouter()

const code = ref('')

function handleSubmit() {
  const roomId = parseRoomId(code.value)
  if (roomId) router.push({ name: 'room-match', params: { roomId } })
}
</script>

<template>
  <BasePanel>
    <h2>Rejoindre une salle</h2>
    <p>Le mot de passe vous sera demandé si la salle en a un.</p>
    <form @submit.prevent="handleSubmit">
      <FormField label="Code ou lien de la salle">
        <BaseInput v-model="code" required autocomplete="off" spellcheck="false" />
      </FormField>
      <BaseButton variant="primary" type="submit">Rejoindre</BaseButton>
    </form>
  </BasePanel>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.75rem;
}
</style>
