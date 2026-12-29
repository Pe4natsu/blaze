<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <header class="app-header">
    <span class="brand">Blaze</span>
    <nav aria-label="Navigation principale">
      <RouterLink :to="{ name: 'match' }">Match</RouterLink>
      <RouterLink :to="{ name: 'cards' }">Cartes</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0 1rem;
  background: var(--color-board);
  color: var(--color-surface);
}

.brand {
  font: 600 1.4rem/1 var(--font-heading);
  text-transform: uppercase;
}

nav {
  display: flex;
}

nav a {
  padding: 0.6rem 0.9rem;
  border-bottom: 3px solid transparent;
  color: inherit;
  font: 500 0.98rem/1.6 var(--font-heading);
  text-decoration: none;
}

nav a:hover {
  border-bottom-color: var(--color-ink-soft);
}

nav a.router-link-exact-active {
  border-bottom-color: var(--color-highlight);
}

nav a:focus-visible {
  outline-color: var(--color-highlight);
  outline-offset: -3px;
}
</style>
