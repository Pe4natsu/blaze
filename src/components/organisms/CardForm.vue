<script setup lang="ts">
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BaseTextarea from '@/components/atoms/BaseTextarea.vue'
import FormField from '@/components/molecules/FormField.vue'
import { useRoomGameStore } from '@/stores/roomGame'
import type { Card } from '@/types/game'

const emit = defineEmits<{ delete: [] }>()

const card = defineModel<Card>({ required: true })

const roomGame = useRoomGameStore()

function update(changes: Partial<Card>) {
  card.value = { ...card.value, ...changes }
}
</script>

<template>
  <form @submit.prevent>
    <h2>Modifier la carte</h2>
    <FormField label="Nom">
      <BaseInput :model-value="card.name" @update:model-value="update({ name: $event })" />
    </FormField>
    <FormField label="Effet">
      <BaseTextarea
        rows="4"
        :model-value="card.effect"
        @update:model-value="update({ effect: $event })"
      />
    </FormField>
    <FormField label="Description">
      <BaseTextarea
        rows="2"
        :model-value="card.description"
        @update:model-value="update({ description: $event })"
      />
    </FormField>
    <div class="footer">
      <span class="hint">
        Les modifications sont
        {{ roomGame.game ? 'partagées avec la salle' : 'enregistrées dans ce navigateur' }}
        au fil de la saisie.
      </span>
      <BaseButton variant="danger" @click="emit('delete')">Supprimer</BaseButton>
    </div>
  </form>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.75rem;
}

.hint {
  color: var(--color-ink-soft);
  font-size: 0.87rem;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
</style>
