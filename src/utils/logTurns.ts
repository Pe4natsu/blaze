import type { LogEntry } from '@/types/game'

export interface LogTurn {
  title: string
  entries: LogEntry[]
}

/** Oldest first, so a match reads from top to bottom. The store keeps the newest first. */
export function groupByTurn(entries: LogEntry[]): LogTurn[] {
  const turns: LogTurn[] = []
  for (const entry of [...entries].reverse()) {
    const title = entry.turn === 0 ? 'Préparation' : `Tour ${entry.turn}`
    const last = turns.at(-1)
    if (last?.title === title) last.entries.push(entry)
    else turns.push({ title, entries: [entry] })
  }
  return turns
}
