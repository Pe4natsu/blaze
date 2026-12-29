import { jsPDF } from 'jspdf'

import type { LogEntry } from '@/types/game'

import { groupByTurn } from './logTurns'
import { PLAYER_NAMES } from './table'

// All sizes are in points, on A4 pages.
const MARGIN = 48
const FONT_SIZE = 11
const LINE_HEIGHT = 15
const BAR_WIDTH = 3.5
const TEXT_LEFT = MARGIN + 11

// The built-in PDF fonts only have Western European characters, so no emoji for example.
const UNSUPPORTED =
  /[^\x20-\x7e\xa0-\xff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u2013\u2014\u2018-\u201a\u201c-\u201e\u2022\u2026\u20ac]/gu

/** Draws the log like the panel: turn titles, team-coloured bars and bold player names. */
export function createLogPdf(entries: LogEntry[]): jsPDF {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const width = pdf.internal.pageSize.getWidth()
  const height = pdf.internal.pageSize.getHeight()
  const textWidth = width - MARGIN - TEXT_LEFT
  let y = MARGIN

  function paintPage() {
    pdf.setFillColor(getThemeColor('surface')).rect(0, 0, width, height, 'F')
    y = MARGIN
  }

  function reserve(space: number) {
    if (y + space <= height - MARGIN) return
    pdf.addPage()
    paintPage()
  }

  function write(text: string | string[], x: number, color: string, style: 'normal' | 'bold') {
    pdf.setFont('helvetica', style).setTextColor(getThemeColor(color))
    pdf.text(text, x, y, { baseline: 'top', lineHeightFactor: LINE_HEIGHT / pdf.getFontSize() })
  }

  function writeEntry({ player, text }: LogEntry) {
    const name = player ? PLAYER_NAMES[player] : ''
    const printable = text.normalize('NFC').replace(UNSUPPORTED, '?')
    pdf.setFontSize(FONT_SIZE).setFont('helvetica', 'bold')
    const nameWidth = name && pdf.getTextWidth(`${name} `)
    pdf.setFont('helvetica', 'normal')
    const [firstLine = '', ...otherLines]: string[] = pdf.splitTextToSize(printable, textWidth, {
      textIndent: nameWidth || 0,
    })

    const barHeight = (otherLines.length + 1) * LINE_HEIGHT
    reserve(barHeight)
    pdf.setFillColor(getThemeColor(player ?? 'line'))
    pdf.rect(MARGIN, y - 4, BAR_WIDTH, barHeight, 'F')
    if (player) write(name, TEXT_LEFT, player, 'bold')
    write(firstLine, TEXT_LEFT + (nameWidth || 0), 'ink', 'normal')
    y += LINE_HEIGHT
    if (otherLines.length > 0) write(otherLines, TEXT_LEFT, 'ink', 'normal')
    y += otherLines.length * LINE_HEIGHT + 4
  }

  paintPage()
  pdf.setFontSize(18)
  write('JOURNAL', MARGIN, 'ink', 'bold')
  y += 32
  for (const turn of groupByTurn(entries)) {
    // Keeps the title on the same page as its first action.
    reserve(20 + LINE_HEIGHT)
    pdf.setFontSize(12)
    write(turn.title, MARGIN, 'ink-soft', 'bold')
    y += 20
    turn.entries.forEach(writeEntry)
    y += 10
  }
  return pdf
}

export function downloadLogPdf(entries: LogEntry[]) {
  // The Swedish date format is year-month-day, which sorts well in a folder.
  const date = new Date().toLocaleDateString('sv-SE')
  createLogPdf(entries).save(`blaze-journal-${date}.pdf`)
}

function getThemeColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
}
