import { defineStore } from 'pinia'

import type { LogEntry, PlayerId, Position } from '@/types/game'
import { sumDice } from '@/utils/dice'
import { BAR_NAMES, BAR_SLOTS } from '@/utils/table'

import { useCardStore } from './cards'
import { useMatchStore } from './match'
import { useGameState } from './roomGame'

/** Far more than a full match needs, and still small enough for the browser storage. */
const MAX_ENTRIES = 5000

/** Listens to the match actions, so the match store does not need to know about the log. */
export const useLogStore = defineStore('log', () => {
  const cardStore = useCardStore()
  const matchStore = useMatchStore()
  /** Newest first. */
  const entries = useGameState('log', 'blaze:log:v2', () => [])

  matchStore.$onAction(({ name, args, after }) => {
    switch (name) {
      case 'dropAt':
        return logDrop(args[0])
      case 'removePlacement':
        return logCard(args[0], (card) => `retire ${card}`)
      case 'toggleActivated':
        return logCard(args[0], (card, isActivated) =>
          isActivated ? `annule l'activation de ${card}` : `active ${card}`,
        )
      case 'clearTeam':
        return addForPlayer(args[0], 'vide son équipe')
      case 'fillTeam':
        return logFill(args[0], after)
      case 'startPlay':
        if (!matchStore.areTeamsReady) return
        return after(() => add('Les équipes sont prêtes, place au jeu'))
      case 'editTeams':
        return add('Modification des équipes')
      case 'endTurn':
        return addForPlayer(matchStore.match.activePlayer, 'termine son tour')
      case 'resetMatch':
        return after(clear)
      case 'roll':
        return after(logRoll)
      case 'changeScore':
        return logScore(args[0], after)
    }
  })

  function add(text: string, details: Pick<LogEntry, 'player' | 'diceCount'> = {}) {
    const entry = { id: crypto.randomUUID(), turn: matchStore.match.turn, text, ...details }
    entries.value = [entry, ...entries.value].slice(0, MAX_ENTRIES)
  }

  function clear() {
    entries.value = []
  }

  function addForPlayer(player: PlayerId, text: string) {
    add(text, { player })
  }

  function getCardName(cardId: string): string {
    return cardStore.cardsById.get(cardId)?.name || 'Carte sans nom'
  }

  function describe(cardId: string, position: Position): string {
    return `${getCardName(cardId)} (${getSpotName(position)})`
  }

  function logCard(id: string, getText: (card: string, isActivated: boolean) => string) {
    const placement = matchStore.match.placements.find((p) => p.id === id)
    if (!placement) return
    const card = describe(placement.cardId, placement)
    addForPlayer(placement.player, getText(card, placement.isActivated))
  }

  function logDrop(target: Position) {
    const { selection, selectedPlacement: moving } = matchStore
    if (!selection || !matchStore.canDropAt(target)) return

    const occupant = matchStore.getPlacementAt(target)
    if (selection.type === 'library') {
      const card = describe(selection.cardId, target)
      const text = occupant
        ? `remplace ${getCardName(occupant.cardId)} par ${card}`
        : `place ${card}`
      return addForPlayer(target.player, text)
    }
    if (!moving) return
    const text = occupant
      ? `échange ${describe(moving.cardId, moving)} et ${describe(occupant.cardId, occupant)}`
      : `déplace ${getCardName(moving.cardId)} (${getSpotName(moving)} vers ${getSpotName(target)})`
    addForPlayer(target.player, text)
  }

  function logFill(player: PlayerId, after: (callback: () => void) => void) {
    const before = matchStore.getTeam(player).length
    after(() => {
      const added = matchStore.getTeam(player).length - before
      if (added === 0) return
      addForPlayer(player, `complète son équipe au hasard (${added} carte${added > 1 ? 's' : ''})`)
    })
  }

  function logRoll() {
    const { roll, dice, phase, activePlayer } = matchStore.match
    const result = roll.length > 1 ? `${roll.join(' + ')} = ${sumDice(roll)}` : roll.join()
    const text = `${roll.length}d${dice.sides} : ${result}`
    if (phase === 'setup') return add(`Lancer de ${text}`, { diceCount: roll.length })
    add(`lance ${text}`, { player: activePlayer, diceCount: roll.length })
  }

  function logScore(player: PlayerId, after: (callback: () => void) => void) {
    const before = matchStore.match.score[player]
    after(() => {
      const { score } = matchStore.match
      if (score[player] === before) return
      const text = score[player] > before ? 'marque un but' : 'perd un but'
      addForPlayer(player, `${text} : ${score.red} - ${score.blue}`)
    })
  }

  return { entries, clear }
})

function getSpotName({ bar, slot }: Position): string {
  return BAR_SLOTS[bar] === 1 ? BAR_NAMES[bar] : `${BAR_NAMES[bar]} ${slot + 1}`
}
