export type Point = [x: number, y: number]

/** Joints of a player in a 100 x 100 box. */
export interface Pose {
  head: Point
  chest: Point
  hip: Point
  /** Elbow, hand. */
  arms: [Point, Point][]
  /** Knee, ankle, toe. */
  legs: [Point, Point, Point][]
  ball?: Point
}

// prettier-ignore
export const GOALKEEPER_POSE: Pose = {
  head: [60, 31], chest: [51, 43], hip: [36, 60],
  arms: [[[66, 28], [80, 16]], [[68, 42], [84, 29]]],
  legs: [[[22, 68], [9, 78], [4, 72]], [[40, 78], [25, 90], [18, 93]]],
  ball: [91, 14],
}

/** Not in the list below: cards pick a pose by its place there, so adding one would change them. */
// prettier-ignore
export const PASSING_POSE: Pose = {
  head: [43, 15], chest: [44, 32], hip: [47, 54],
  arms: [[[29, 40], [17, 48]], [[59, 40], [71, 47]]],
  legs: [[[41, 74], [34, 91], [43, 94]], [[60, 70], [70, 86], [78, 81]]],
  ball: [90, 88],
}

// prettier-ignore
export const OUTFIELD_POSES = {
  shooting: {
    head: [38, 15], chest: [40, 31], hip: [45, 53],
    arms: [[[25, 38], [12, 31]], [[55, 38], [67, 30]]],
    legs: [[[41, 73], [35, 91], [44, 94]], [[63, 58], [80, 67], [87, 61]]],
    ball: [92, 46],
  },
  dribbling: {
    head: [56, 14], chest: [51, 30], hip: [46, 52],
    arms: [[[65, 40], [73, 28]], [[34, 36], [27, 50]]],
    legs: [[[63, 61], [60, 80], [69, 82]], [[39, 71], [21, 77], [16, 86]]],
    ball: [83, 86],
  },
  heading: {
    head: [54, 23], chest: [48, 38], hip: [42, 58],
    arms: [[[64, 44], [76, 35]], [[33, 42], [21, 33]]],
    legs: [[[51, 74], [38, 87], [34, 94]], [[30, 70], [15, 76], [9, 83]]],
    ball: [68, 8],
  },
  sliding: {
    head: [27, 37], chest: [32, 53], hip: [47, 72],
    arms: [[[18, 64], [12, 82]], [[47, 48], [60, 42]]],
    legs: [[[66, 72], [84, 80], [90, 73]], [[62, 87], [45, 92], [38, 90]]],
    ball: [92, 57],
  },
  celebrating: {
    head: [50, 17], chest: [50, 34], hip: [50, 56],
    arms: [[[33, 28], [27, 10]], [[67, 28], [73, 10]]],
    legs: [[[42, 75], [38, 92], [30, 95]], [[58, 75], [62, 92], [70, 95]]],
    ball: [86, 90],
  },
  waiting: {
    head: [46, 14], chest: [46, 31], hip: [46, 54],
    arms: [[[28, 41], [38, 54]], [[64, 41], [54, 54]]],
    legs: [[[43, 74], [41, 92], [49, 95]], [[61, 64], [62, 80], [71, 80]]],
    ball: [69, 91],
  },
  sprinting: {
    head: [65, 17], chest: [57, 32], hip: [46, 52],
    arms: [[[72, 43], [84, 34]], [[40, 33], [28, 43]]],
    legs: [[[66, 58], [62, 77], [71, 80]], [[36, 71], [17, 71], [10, 79]]],
  },
} satisfies Record<string, Pose>
