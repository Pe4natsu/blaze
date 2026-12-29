<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseButton from '@/components/atoms/BaseButton.vue'
import BasePanel from '@/components/atoms/BasePanel.vue'
import ButtonRow from '@/components/atoms/ButtonRow.vue'
import { useLogStore } from '@/stores/log'
import { groupByTurn } from '@/utils/logTurns'
import { PLAYER_NAMES } from '@/utils/table'

const logStore = useLogStore()

// Entries saved earlier are shown at once, only new ones appear with an animation.
const savedIds = new Set(logStore.entries.map((entry) => entry.id))

const turns = computed(() => groupByTurn(logStore.entries))

const hasDownloadFailed = ref(false)

async function handleDownload() {
  hasDownloadFailed.value = false
  try {
    // The PDF library is large, so it is only loaded when it is needed.
    const { downloadLogPdf } = await import('@/utils/logPdf')
    downloadLogPdf(logStore.entries)
  } catch (err) {
    console.error(err)
    hasDownloadFailed.value = true
  }
}
</script>

<template>
  <BasePanel aria-label="Journal">
    <div class="header">
      <h2>Journal</h2>
      <ButtonRow>
        <BaseButton
          aria-label="Télécharger le journal en PDF"
          :disabled="turns.length === 0"
          @click="handleDownload"
        >
          Télécharger
        </BaseButton>
        <BaseButton
          aria-label="Effacer le journal"
          :disabled="turns.length === 0"
          @click="logStore.clear"
        >
          Effacer
        </BaseButton>
      </ButtonRow>
    </div>
    <p v-if="hasDownloadFailed" class="error" role="alert">
      Le PDF n'a pas pu être créé. Réessayez.
    </p>
    <p v-if="turns.length === 0" class="empty">Les actions du match s'affichent ici.</p>
    <!-- Focusable so it can be scrolled with the keyboard. -->
    <div v-else class="turns" role="region" aria-label="Actions du match" tabindex="0">
      <div class="timeline">
        <section v-for="{ title, entries } in turns" :key="title">
          <h3>{{ title }}</h3>
          <ul>
            <li
              v-for="entry in entries"
              :key="entry.id"
              :class="[
                entry.player,
                { 'is-new': !savedIds.has(entry.id), 'is-roll': entry.diceCount !== undefined },
              ]"
              :style="{ '--last-die': (entry.diceCount ?? 1) - 1 }"
            >
              <strong v-if="entry.player">{{ PLAYER_NAMES[entry.player] }}</strong> {{ entry.text }}
            </li>
          </ul>
        </section>
      </div>
    </div>
  </BasePanel>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

h2 {
  font-size: 1.1rem;
}

h3 {
  margin-bottom: 0.3rem;
  color: var(--color-ink-soft);
  font: 500 0.9rem/1.2 var(--font-heading);
}

.error {
  color: var(--color-error);
}

.empty {
  color: var(--color-ink-soft);
}

/* The reversed direction only makes scrolling start from, and stick to, the latest action. */
.turns {
  display: flex;
  flex-direction: column-reverse;
  max-height: 16rem;
  overflow-y: auto;
}

.timeline {
  display: grid;
  gap: 0.75rem;
}

ul {
  display: grid;
  gap: 0.25rem;
}

li {
  padding: 0.1rem 0 0.1rem 0.5rem;
  border-left: 4px solid var(--team, var(--color-line));
  overflow-wrap: anywhere;
  font-size: 0.87rem;
  line-height: 1.35;
}

.red {
  --team: var(--color-red);
}

.blue {
  --team: var(--color-blue);
}

strong {
  color: var(--team);
}

.is-new {
  animation: appear 0.2s ease-out backwards;
}

/* A roll stays hidden until the last die has landed, so the log does not give it away. */
.is-new.is-roll {
  animation-delay: calc(var(--roll-duration) + var(--roll-stagger) * var(--last-die));
}

@keyframes appear {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-new {
    animation: none;
  }
}
</style>
