<script setup lang="ts">
import { RouterView } from 'vue-router'

import ErrorBoundary from '@/components/molecules/ErrorBoundary.vue'
import AppHeader from '@/components/organisms/AppHeader.vue'
import AppLayout from '@/components/templates/AppLayout.vue'
</script>

<template>
  <AppLayout>
    <template #header>
      <AppHeader />
    </template>
    <RouterView v-slot="{ Component, route }">
      <!-- Rooms and the tutorial stay open while switching between their pages. -->
      <ErrorBoundary :key="String(route.params.roomId ?? route.matched[0]?.path)">
        <component :is="Component" />
      </ErrorBoundary>
    </RouterView>
  </AppLayout>
</template>
