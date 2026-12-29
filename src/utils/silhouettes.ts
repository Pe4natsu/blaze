import type { Card } from '@/types/game'

import { isGoalkeeperCard } from './formation'
import { GOALKEEPER_POSE, OUTFIELD_POSES, PASSING_POSE, type Point, type Pose } from './poses'

/** Poses chosen for the sample cards. Other cards get one from their id. */
const SAMPLE_POSES: Record<string, Pose> = {
  'sample-sweeper': OUTFIELD_POSES.heading,
  'sample-defender': OUTFIELD_POSES.sliding,
  'sample-playmaker': OUTFIELD_POSES.waiting,
  'sample-midfielder': PASSING_POSE,
  'sample-winger': OUTFIELD_POSES.dribbling,
  'sample-striker': OUTFIELD_POSES.shooting,
  'sample-attacker': OUTFIELD_POSES.sprinting,
  'sample-captain': OUTFIELD_POSES.celebrating,
}

/** A segment with rounded ends that narrows from one radius to the other. */
function drawLimb([ax, ay]: Point, [bx, by]: Point, startRadius: number, endRadius: number) {
  const length = Math.hypot(bx - ax, by - ay)
  const nx = (ay - by) / length
  const ny = (bx - ax) / length
  const at = (x: number, y: number, r: number) =>
    `${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}`
  const arc = (r: number) => `A${r} ${r} 0 0 0 `
  return (
    `M${at(ax, ay, startRadius)}L${at(bx, by, endRadius)}${arc(endRadius)}${at(bx, by, -endRadius)}` +
    `L${at(ax, ay, -startRadius)}${arc(startRadius)}${at(ax, ay, startRadius)}Z`
  )
}

function drawDisc([x, y]: Point, radius: number) {
  return `M${x - radius} ${y}a${radius} ${radius} 0 0 0 ${radius * 2} 0a${radius} ${radius} 0 0 0 ${-radius * 2} 0Z`
}

function drawPose({ head, chest, hip, arms, legs, ball }: Pose): string {
  return [
    drawDisc(head, 7),
    drawLimb(chest, hip, 8.5, 6.5),
    ...arms.flatMap(([elbow, hand]) => [
      drawLimb(chest, elbow, 5, 3.4),
      drawLimb(elbow, hand, 3.4, 2.8),
    ]),
    ...legs.flatMap(([knee, ankle, toe]) => [
      drawLimb(hip, knee, 6.5, 4.6),
      drawLimb(knee, ankle, 4.6, 2.8),
      drawLimb(ankle, toe, 3.2, 2.4),
    ]),
    ball ? drawDisc(ball, 6) : '',
  ].join('')
}

const GOALKEEPER_PATH = drawPose(GOALKEEPER_POSE)
const POSES = Object.values<Pose>(OUTFIELD_POSES)

/** SVG path of the card's player. The pose depends on the id, so a card always looks the same. */
export function getSilhouettePath(card: Card): string {
  if (isGoalkeeperCard(card)) return GOALKEEPER_PATH
  const hash = [...card.id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0)
  return drawPose(SAMPLE_POSES[card.id] ?? POSES[hash % POSES.length]!)
}
