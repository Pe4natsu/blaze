import { useEventListener } from '@vueuse/core'
import { computed, ref } from 'vue'

import { useMatchStore } from '@/stores/match'
import type { Position } from '@/types/game'
import { TABLE_BARS } from '@/utils/table'

/** What happens if the dragged card is released now. */
type DropAction = { type: 'place'; position: Position } | { type: 'remove'; placementId: string }

/**
 * Follows a dragged card over the page. The table needs `data-table`, and each bar needs
 * `data-bar` with its index in TABLE_BARS.
 */
export function useTableDrag() {
  const matchStore = useMatchStore()
  const hovered = ref<DropAction>()

  const isDragging = computed(() => {
    const { selection } = matchStore
    return selection !== null && selection.type !== 'inspect' && selection.isDragged === true
  })
  const action = computed(() => (isDragging.value ? hovered.value : undefined))
  const draggedPlacementId = computed(() =>
    isDragging.value ? matchStore.selectedPlacement?.id : undefined,
  )

  function findAction(event: DragEvent): DropAction | undefined {
    if (!isDragging.value) return undefined
    // Firefox can target the text inside an element.
    const node = event.target as Node
    const element = node instanceof Element ? node : node.parentElement

    if (element?.closest('[data-table]')) {
      const bar = element.closest<HTMLElement>('[data-bar]')
      const position = bar && findNearestSpot(bar, event.clientY)
      return position && matchStore.canDropAt(position) ? { type: 'place', position } : undefined
    }
    const placement = matchStore.selectedPlacement
    if (!placement || !matchStore.canRemove(placement)) return undefined
    return { type: 'remove', placementId: placement.id }
  }

  useEventListener(document, 'dragstart', () => {
    hovered.value = undefined
  })

  // Entering an element fires dragenter first, and dragover only on the next tick.
  useEventListener(document, ['dragenter', 'dragover'], (event) => {
    const next = findAction(event)
    if (next) event.preventDefault()
    // This runs on every mouse move, so only a real change may re-render the table.
    if (!isSameAction(next, hovered.value)) hovered.value = next
  })

  useEventListener(document, 'drop', (event) => {
    const dropped = findAction(event)
    if (!dropped) return
    event.preventDefault()
    if (dropped.type === 'place') matchStore.dropAt(dropped.position)
    else matchStore.removePlacement(dropped.placementId)
  })

  return { action, draggedPlacementId }
}

function isSameAction(a: DropAction | undefined, b: DropAction | undefined): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Lets players aim at a whole bar instead of a single spot. */
function findNearestSpot(bar: HTMLElement, y: number): Position | undefined {
  const tableBar = TABLE_BARS[Number(bar.dataset.bar)]
  if (!tableBar) return undefined
  const distances = [...bar.querySelectorAll('li')].map((spot) => {
    const { top, bottom } = spot.getBoundingClientRect()
    return Math.max(top - y, y - bottom, 0)
  })
  return { ...tableBar, slot: distances.indexOf(Math.min(...distances)) }
}
