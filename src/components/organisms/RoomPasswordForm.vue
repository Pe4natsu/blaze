<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import FormField from '@/components/molecules/FormField.vue'

interface Props {
  isWrong: boolean
}

defineProps<Props>()
const emit = defineEmits<{ submit: [password: string] }>()

const password = ref('')
</script>

<template>
  <BasePanel class="panel">
    <h1>Salle protégée</h1>
    <form @submit.prevent="emit('submit', password)">
      <FormField label="Mot de passe">
        <BaseInput v-model="password" type="password" required autocomplete="off" />
      </FormField>
      <p v-if="isWrong" class="error" role="alert">Mot de passe incorrect.</p>
      <BaseButton variant="primary" type="submit">Entrer</BaseButton>
    </form>
  </BasePanel>
</template>

<style scoped>
.panel {
  width: min(24rem, 100%);
  margin: 6vh auto 0;
}

form {
  display: grid;
  gap: 0.75rem;
}

.error {
  color: var(--color-error);
}
</style>
