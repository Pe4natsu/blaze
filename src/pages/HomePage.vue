<script setup lang="ts">
import { RouterLink } from 'vue-router'

const CHOICES = [
  { route: 'match', name: 'Mode local', description: 'Deux joueurs sur le même écran.' },
  {
    route: 'multiplayer',
    name: 'Mode multijoueur',
    description: 'Jouez en ligne dans une salle partagée.',
  },
  {
    route: 'tutorial-match',
    name: 'Tutoriel',
    description: 'Découvrez comment utiliser cette application.',
  },
]
</script>

<template>
  <div class="home">
    <h1>Blaze</h1>
    <nav aria-label="Menu">
      <RouterLink
        v-for="choice in CHOICES"
        :key="choice.route"
        :to="{ name: choice.route }"
        class="choice"
      >
        <span class="name">{{ choice.name }}</span>
        {{ choice.description }}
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

.choice {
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

.choice:hover {
  translate: 0 -3px;
}

.choice:last-child {
  grid-column: 1 / -1;
}

.name {
  font: 600 1.5rem/1.2 var(--font-heading);
}

@media (prefers-reduced-motion: reduce) {
  .choice {
    transition: none;
  }
}
</style>
