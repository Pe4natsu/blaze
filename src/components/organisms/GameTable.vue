<script setup lang="ts">
import { computed } from 'vue'

import TableBar from '@/components/atoms/TableBar.vue'
import TableSlot from '@/components/molecules/TableSlot.vue'
import DragPreview from '@/components/organisms/DragPreview.vue'
import { useTableDrag } from '@/composables/useTableDrag'
import { useCardStore } from '@/stores/cards'
import { useMatchStore } from '@/stores/match'
import type { BarId, Placement, PlayerId, Position } from '@/types/game'
import { BAR_SLOTS, TABLE_BARS } from '@/utils/table'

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
      <TableBar
        v-for="({ player, bar, slots }, index) in bars"
        :key="`${player}-${bar}`"
        :player="player"
        :bar="bar"
        :is-over="isOver(player, bar)"
        :data-bar="index"
      >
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
      </TableBar>
    </div>
    <DragPreview :action="action?.type" />
  </section>
</template>

<style scoped>
.table {
  overflow-x: auto;
  padding: 0 12px 46px;
  border-radius: 10px;
  background: var(--paper) var(--color-board);
  box-shadow:
    0 5px 0 #101a26,
    0 11px 18px rgb(10 20 30 / 45%);
}

.bars {
  display: grid;
  grid-template-columns: repeat(8, minmax(6.4rem, 1fr));
  min-width: calc(8 * 6.4rem);
  position: relative;
  isolation: isolate;
  /* Centre spot and circle, halfway line, paper grain, mown stripes. */
  background:
    radial-gradient(
      circle at 50% 52.6%,
      var(--color-surface) 4px,
      transparent 5px 6.4rem,
      var(--color-chalk) 6.45rem 6.62rem,
      transparent 6.67rem
    ),
    linear-gradient(
      90deg,
      transparent calc(50% - 1.5px),
      var(--color-chalk) 0 calc(50% + 1.5px),
      transparent 0
    ),
    var(--paper),
    repeating-linear-gradient(
      90deg,
      var(--color-field) 0 6.25%,
      var(--color-field-light) 6.25% 12.5%
    );
}

/* Penalty areas. */
.bars::before,
.bars::after {
  position: absolute;
  z-index: -1;
  top: calc(50% + 18px);
  width: 15.5%;
  height: 25rem;
  border: 3px solid var(--color-chalk);
  translate: 0 -50%;
  content: '';
}

.bars::before {
  left: 0;
  border-left: 0;
}

.bars::after {
  right: 0;
  border-right: 0;
}
</style>
