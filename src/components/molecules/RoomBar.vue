<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

import BaseButton from '@/components/atoms/BaseButton.vue'

interface Props {
  roomId: string
  status: string
  isOnline: boolean
}

defineProps<Props>()

const { copy, copied } = useClipboard({ legacy: true })

function handleCopy() {
  // Without the page inside the room, so the link always opens the match.
  copy(window.location.href.replace(/\/cards$/, ''))
}
</script>

<template>
  <section class="room" aria-label="Salle">
    <p>
      Salle <strong>{{ roomId }}</strong>
    </p>
    <BaseButton @click="handleCopy">{{ copied ? 'Lien copié' : 'Copier le lien' }}</BaseButton>
    <p class="status" :class="{ 'is-online': isOnline }" role="status">{{ status }}</p>
  </section>
</template>

<style scoped>
.room {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 1rem;
  margin-bottom: 0.75rem;
  color: var(--color-surface);
}

strong {
  font: 600 1.2rem/1 var(--font-heading);
  letter-spacing: 0.08em;
  user-select: all;
}

.status::before {
  display: inline-block;
  width: 0.65rem;
  height: 0.65rem;
  margin-right: 0.4rem;
  border-radius: 50%;
  background: var(--color-highlight);
  content: '';
}

.is-online::before {
  background: #7fc97a;
}
</style>
