import type { GamePatch, GameState, GameUpdate } from '@/types/room'

type FlatGame = Map<string, string>

/** Splits the game into small parts, so players changing different things never conflict. */
function flattenGame({ match, cards, log }: GameState): FlatGame {
  const { placements, score, ...fields } = match
  const parts: [string, unknown][] = [
    // Cards come first, so a card always exists before it is placed.
    ...cards.map((card): [string, unknown] => [`cards.${card.id}`, card]),
    ...Object.entries(fields).map(([key, value]): [string, unknown] => [`match.${key}`, value]),
    ...Object.entries(score).map(([key, value]): [string, unknown] => [`score.${key}`, value]),
    ...placements.map((p): [string, unknown] => [`placements.${p.id}`, p]),
    // Oldest first, because each new entry is added at the start of the log.
    ...log.map((entry): [string, unknown] => [`log.${entry.id}`, entry]).reverse(),
  ]
  return new Map(parts.map(([key, value]) => [key, JSON.stringify(value)]))
}

function diffGames(before: FlatGame, after: FlatGame): GamePatch {
  const patch: GamePatch = {}
  for (const [key, json] of after) if (before.get(key) !== json) patch[key] = json
  for (const key of before.keys()) if (!after.has(key)) patch[key] = null
  return patch
}

function applyPatch(game: GameState, patch: GamePatch) {
  for (const [key, json] of Object.entries(patch)) {
    const dot = key.indexOf('.')
    const section = key.slice(0, dot)
    const id = key.slice(dot + 1)
    const value = json === null ? undefined : JSON.parse(json)
    if (section === 'cards') setItem(game.cards, id, value, 'push')
    else if (section === 'placements') setItem(game.match.placements, id, value, 'push')
    else if (section === 'log') setItem(game.log, id, value, 'unshift')
    else if (section === 'score') Object.assign(game.match.score, { [id]: value })
    else if (section === 'match') Object.assign(game.match, { [id]: value })
  }
}

function setItem<T extends { id: string }>(
  items: T[],
  id: string,
  value: T | undefined,
  add: 'push' | 'unshift',
) {
  const index = items.findIndex((item) => item.id === id)
  if (!value) {
    if (index !== -1) items.splice(index, 1)
  } else if (index === -1) items[add](value)
  else items[index] = value
}

/**
 * One side of a connection between the host and a guest. When both change the same part at the
 * same time, the guest's value wins: the host applies it, and the guest ignores the older one.
 */
export function createGameLink(
  game: GameState,
  isHost: boolean,
  send: (update: GameUpdate) => void,
) {
  /** What the other side has, once it has received everything sent so far. */
  let synced = flattenGame(game)
  let sentSeq = 0
  let receivedSeq = 0
  /** Last update in which this side changed each part. */
  const lastSent = new Map<string, number>()

  function push() {
    const current = flattenGame(game)
    const patch = diffGames(synced, current)
    const keys = Object.keys(patch)
    if (keys.length === 0) return
    synced = current
    sentSeq++
    for (const key of keys) lastSent.set(key, sentSeq)
    send({ patch, seq: sentSeq, ack: receivedSeq })
  }

  function receive(update: GameUpdate) {
    // Otherwise a local change not sent yet would be mistaken for one from the other side.
    push()
    receivedSeq = update.seq

    const accepted = Object.fromEntries(
      Object.entries(update.patch).filter(
        ([key]) => isHost || (lastSent.get(key) ?? 0) <= update.ack,
      ),
    )
    applyPatch(game, accepted)
    for (const [key, json] of Object.entries(accepted)) {
      if (json === null) synced.delete(key)
      else synced.set(key, json)
    }
    if (isHost) send({ patch: {}, seq: sentSeq, ack: receivedSeq })
  }

  return { push, receive }
}

export type GameLink = ReturnType<typeof createGameLink>
