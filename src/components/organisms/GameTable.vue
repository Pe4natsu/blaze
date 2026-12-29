<script setup lang="ts">
import { computed } from 'vue'

import TableSlot from '@/components/molecules/TableSlot.vue'
import DragPreview from '@/components/organisms/DragPreview.vue'
import { useTableDrag } from '@/composables/useTableDrag'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'
import type { BarId, Placement, PlayerId, Position } from '@/types/game'
import { BAR_NAMES, BAR_SLOTS, PLAYER_NAMES, TABLE_BARS } from '@/utils/table'

const cardStore = useCardStore()
const matchStore = useMatchStore()
const { action, draggedPlacementId } = useTableDrag()

const bars = computed(() =>
  TABLE_BARS.map(({ player, bar }) => ({
    player,
    bar,
    slots: Array.from({ length: BAR_SLOTS[bar] }, (_, slot) => createSlot({ player, bar, slot })),
  })),
)

function isOver(player: PlayerId, bar: BarId, slot?: number): boolean {
  if (action.value?.type !== 'place') return false
  const { position } = action.value
  if (position.player !== player || position.bar !== bar) return false
  return slot === undefined || position.slot === slot
}

function createSlot(position: Position) {
  const placement = matchStore.getPlacementAt(position)
  return {
    position,
    placement,
    card: placement && cardStore.cardsById.get(placement.cardId),
    isDroppable: matchStore.canDropAt(position),
    isSelected: placement !== undefined && matchStore.selectedPlacement?.id === placement.id,
    isDragged: placement !== undefined && draggedPlacementId.value === placement.id,
    isActivated: placement?.isActivated ?? false,
  }
}

function handleSelect(placement: Placement | undefined) {
  if (!placement) return
  const isSelected = matchStore.selectedPlacement?.id === placement.id
  matchStore.selection = isSelected ? null : { type: 'inspect', placementId: placement.id }
}

function handleGrab(placement: Placement | undefined) {
  if (!placement) return
  matchStore.selection = { type: 'move', placementId: placement.id, isDragged: true }
}
</script>

<template>
  <section class="table" data-table aria-label="Table">
    <div class="bars">
      <div
        v-for="({ player, bar, slots }, index) in bars"
        :key="`${player}-${bar}`"
        class="bar"
        :class="[player, { 'is-over': isOver(player, bar) }]"
        :data-bar="index"
        role="group"
        :aria-label="`${BAR_NAMES[bar]} ${PLAYER_NAMES[player]}`"
      >
        <h3>{{ BAR_NAMES[bar] }}</h3>
        <ul class="rod">
          <TableSlot
            v-for="slot in slots"
            :key="slot.position.slot"
            :position="slot.position"
            :card="slot.card"
            :is-droppable="slot.isDroppable"
            :is-selected="slot.isSelected"
            :is-dragged="slot.isDragged"
            :is-over="isOver(player, bar, slot.position.slot)"
            :is-activated="slot.isActivated"
            @select="handleSelect(slot.placement)"
            @drop="matchStore.dropAt(slot.position)"
            @grab="handleGrab(slot.placement)"
            @release="matchStore.selection = null"
          />
        </ul>
      </div>
    </div>
    <DragPreview :action="action?.type" />
  </section>
</template>

<style scoped>
.table {
  overflow-x: auto;
  padding: 0 14px 14px;
  border-radius: 10px;
  background: var(--color-wood);
}

.bars {
  display: grid;
  grid-template-columns: repeat(8, minmax(6.4rem, 1fr));
  min-width: calc(8 * 6.4rem);
}

.bar {
  display: flex;
  flex-direction: column;
}

h3 {
  padding: 0.35rem 0;
  border-bottom: 5px solid;
  background: var(--color-wood);
  color: #fff;
  font-size: 1rem;
  font-weight: 500;
  text-align: center;
}

.red h3 {
  border-bottom-color: var(--color-red);
}

.blue h3 {
  border-bottom-color: var(--color-blue);
}

.rod {
  display: flex;
  flex: 0 0 42rem;
  min-height: 0;
  flex-direction: column;
  justify-content: center;
  padding: 0.4rem 0.25rem;
  background:
    linear-gradient(90deg, #6d7674, #eef1f0 45%, #8b9492) center / 9px 100% no-repeat,
    var(--color-field);
}

.is-over .rod {
  background:
    linear-gradient(90deg, #6d7674, #eef1f0 45%, #8b9492) center / 9px 100% no-repeat,
    color-mix(in srgb, var(--color-highlight) 35%, var(--color-field));
}

.bar.is-over h3 {
  border-bottom-color: var(--color-highlight);
}

/* Halfway line, drawn between the two midfield bars. */
.bar:nth-child(4) .rod {
  box-shadow: inset -2px 0 var(--color-field-line);
}
</style>
