<template>
  <slot name="header" />
  <main>
    <slot />
  </main>
</template>

<style scoped>
main {
  max-width: 1600px;
  margin: 0 auto;
  padding: 0.75rem 1rem 2rem;
}
</style>
