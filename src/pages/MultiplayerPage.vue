<script setup lang="ts">
import CreateRoomForm from '@/components/organisms/CreateRoomForm.vue'
import JoinRoomForm from '@/components/organisms/JoinRoomForm.vue'
</script>

<template>
  <div class="multiplayer">
    <h1>Mode multijoueur</h1>
    <div class="forms">
      <CreateRoomForm />
      <JoinRoomForm />
    </div>
  </div>
</template>

<style scoped>
.multiplayer {
  display: grid;
  gap: 1rem;
  max-width: 48rem;
  margin: 6vh auto 0;
}

h1 {
  color: var(--color-surface);
}

.forms {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
  gap: 1rem;
}
</style>
