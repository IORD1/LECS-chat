/**
 * Dot positions from the Portfolio Figma file (frames 3, 5 and 4), shared by
 * every version of the shield loader.
 *
 * Each point is the top-left corner of a 47px dot inside the 810px frame,
 * listed by Figma layer name (Ellipse 1 … Ellipse 18), so every dot keeps its
 * identity from shape to shape.
 */
export type Pt = [number, number];

export const FRAME = 810;
export const DOT = 47;

export const SHIELD: Pt[] = [
  [199.5, 222], [268, 206], [326, 182], [387, 159], [448, 182], [506, 206],
  [575, 222], [387, 582], [448, 531], [495, 476], [530, 420], [553, 354],
  [567, 288], [322, 535], [275, 476], [239, 420], [216, 354], [200, 288],
];

export const CIRCLE: Pt[] = [
  [168, 354], [180, 283], [215, 218], [278, 165], [353, 141], [428, 145],
  [503, 175], [493, 540], [549, 493], [587, 429], [601, 354], [587, 280],
  [549, 218], [426, 567], [348, 567], [270, 535], [215, 484], [180, 425],
];

// Frame 4's teal square sits 1px left of the others, so x is shifted +1 to line up.
export const KEY: Pt[] = [
  [129, 297], [161, 245], [218, 217], [284, 231], [327, 270], [350, 326],
  [403, 326], [668, 381], [668, 326], [615, 326], [562, 326], [509, 326],
  [456, 326], [327, 381], [284, 422], [224, 436], [164, 411], [129, 359],
];

// Clockwise order around the circle, from the left-most dot. The shield and
// key run in the same cyclic order, so dots never need to cross each other.
export const RING_ORDER = [1, 2, 3, 4, 5, 6, 7, 13, 12, 11, 10, 9, 8, 14, 15, 16, 17, 18];
export const ringIndex: number[] = [];
RING_ORDER.forEach((name, i) => (ringIndex[name - 1] = i));

// Centre of the circle (from the hidden "Ellipse 19" guide), in dot top-left
// coordinates like the points above.
export const CX = 408.5 - DOT / 2;
export const CY = 377.5 - DOT / 2;
