<script setup lang="ts">
import { RouterLink } from 'vue-router'

const MODES = [
  { route: 'match', name: 'Mode local', description: 'Deux joueurs sur le même écran.' },
  {
    route: 'multiplayer',
    name: 'Mode multijoueur',
    description: 'Jouez en ligne dans une salle partagée.',
  },
]
</script>

<template>
  <div class="home">
    <h1>Blaze</h1>
    <nav aria-label="Modes de jeu">
      <RouterLink v-for="mode in MODES" :key="mode.route" :to="{ name: mode.route }" class="mode">
        <span class="name">{{ mode.name }}</span>
        {{ mode.description }}
      </RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: 1.5rem;
  max-width: 44rem;
  margin: 12vh auto 0;
}

h1 {
  color: var(--color-surface);
  font-size: 3.5rem;
  text-align: center;
}

nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1rem;
}

.mode {
  display: grid;
  gap: 0.4rem;
  padding: 1.5rem;
  border-radius: 9px;
  background: var(--paper) var(--color-surface);
  box-shadow:
    0 4px 0 #bdb399,
    0 9px 14px rgb(10 20 30 / 35%);
  color: inherit;
  text-decoration: none;
  transition: translate 0.12s ease-out;
}

.mode:hover {
  translate: 0 -3px;
}

.name {
  font: 600 1.5rem/1.2 var(--font-heading);
}

@media (prefers-reduced-motion: reduce) {
  .mode {
    transition: none;
  }
}
</style>
