<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'

const hasError = ref(false)

onErrorCaptured((err) => {
  console.error(err)
  hasError.value = true
  return false
})
</script>

<template>
  <BasePanel v-if="hasError" role="alert">
    <p>Une erreur est survenue sur cette page.</p>
    <BaseButton class="retry" @click="hasError = false">Réessayer</BaseButton>
  </BasePanel>
  <slot v-else />
</template>

<style scoped>
.retry {
  justify-self: start;
}
</style>
