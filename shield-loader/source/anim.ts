/**
 * Dot positions from the Portfolio Figma file (frames 3, 5 and 4), shared by
 * every version of the shield loader.
 *
 * Each point is the top-left corner of a 47px dot inside the 810px frame,
 * listed by Figma layer name (Ellipse 1 … Ellipse 18), so every dot keeps its
 * identity from shape to shape.
 */
type Pt = [number, number];

const FRAME = 810;
const DOT = 47;

const SHIELD: Pt[] = [
  [199.5, 222], [268, 206], [326, 182], [387, 159], [448, 182], [506, 206],
  [575, 222], [387, 582], [448, 531], [495, 476], [530, 420], [553, 354],
  [567, 288], [322, 535], [275, 476], [239, 420], [216, 354], [200, 288],
];

const CIRCLE: Pt[] = [
  [168, 354], [180, 283], [215, 218], [278, 165], [353, 141], [428, 145],
  [503, 175], [493, 540], [549, 493], [587, 429], [601, 354], [587, 280],
  [549, 218], [426, 567], [348, 567], [270, 535], [215, 484], [180, 425],
];

// Frame 4's teal square sits 1px left of the others, so x is shifted +1 to line up.
const KEY: Pt[] = [
  [129, 297], [161, 245], [218, 217], [284, 231], [327, 270], [350, 326],
  [403, 326], [668, 381], [668, 326], [615, 326], [562, 326], [509, 326],
  [456, 326], [327, 381], [284, 422], [224, 436], [164, 411], [129, 359],
];

// Clockwise order around the circle, from the left-most dot. The shield and
// key run in the same cyclic order, so dots never need to cross each other.
const RING_ORDER = [1, 2, 3, 4, 5, 6, 7, 13, 12, 11, 10, 9, 8, 14, 15, 16, 17, 18];
const ringIndex: number[] = [];
RING_ORDER.forEach((name, i) => (ringIndex[name - 1] = i));

// Centre of the circle (from the hidden "Ellipse 19" guide), in dot top-left
// coordinates like the points above.
const CX = 408.5 - DOT / 2;
const CY = 377.5 - DOT / 2;
const HOLD = 1300; // time each shape rests
const TRAVEL = 3000; // shape → spinner → shape
const LAPS = 2; // full laps round the ring per trip
// Share of a trip spent on start delays. Higher = tighter comet at full speed
// (≈0.23 piles every dot onto one spot); lower = looser, more even ring.
const CHASE = 0.07;
// Share of each dot's trip spent leaving its shape for the ring, and
// leaving the ring for the next shape.
const PEEL_OFF = 0.4;
const SETTLE = 0.4;

const RADIUS =
  CIRCLE.reduce((sum, [x, y]) => sum + Math.hypot(x - CX, y - CY), 0) / CIRCLE.length;

type Step =
  | { kind: "hold"; shape: Pt[]; ms: number }
  | { kind: "travel"; from: Pt[]; to: Pt[]; ms: number };

const TIMELINE: Step[] = [
  { kind: "hold", shape: SHIELD, ms: HOLD },
  { kind: "travel", from: SHIELD, to: KEY, ms: TRAVEL },
  { kind: "hold", shape: KEY, ms: HOLD },
  { kind: "travel", from: KEY, to: SHIELD, ms: TRAVEL },
];
const TOTAL = TIMELINE.reduce((sum, s) => sum + s.ms, 0);

const angleOf = ([x, y]: Pt) => Math.atan2(y - CY, x - CX);
const radiusOf = ([x, y]: Pt) => Math.hypot(x - CX, y - CY);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)); // to (-π, π]

// Each dot's even slot on the spinner ring (its spot in Figma's circle frame).
// Mid-trip every dot rides its slot, so the 18 dots chase as one clean comet.
const SLOT = CIRCLE.map(angleOf);

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Position and scale of every dot at time `ms` into the loop. */
function frameAt(ms: number): { x: number; y: number; s: number }[] {
  let t = ms % TOTAL;
  let step = TIMELINE[0];
  for (const s of TIMELINE) {
    if (t < s.ms) {
      step = s;
      break;
    }
    t -= s.ms;
  }

  if (step.kind === "hold") {
    return step.shape.map(([x, y]) => ({ x, y, s: 1 }));
  }

  const p = t / step.ms;
  return step.from.map((a, i) => {
    const b = step.to[i];
    const delay = (ringIndex[i] / 17) * CHASE;
    const u = clamp01((p - delay) / (1 - CHASE));

    // How far into leaving the old shape, and into arriving at the new one.
    const on = easeInOutSine(clamp01(u / PEEL_OFF));
    const off = easeInOutSine(clamp01((u - (1 - SETTLE)) / SETTLE));

    // Angle: the spinner's laps, plus each shape's small offset from the even
    // slot, faded out on leaving and in on arriving. Always clockwise.
    const angle =
      SLOT[i] +
      LAPS * Math.PI * 2 * easeInOutSine(u) +
      wrap(angleOf(a) - SLOT[i]) * (1 - on) +
      wrap(angleOf(b) - SLOT[i]) * off;
    // Distance from the centre: shape → ring → shape.
    const r = lerp(lerp(radiusOf(a), RADIUS, on), radiusOf(b), off);

    return {
      x: CX + r * Math.cos(angle),
      y: CY + r * Math.sin(angle),
      s: 1 - 0.22 * Math.sin(Math.PI * u), // a touch smaller while racing
    };
  });
}

const toTransform = ({ x, y, s }: { x: number; y: number; s: number }) =>
  // translate % is relative to the dot itself, so divide by the dot size
  `translate(${(x / DOT) * 100}%, ${(y / DOT) * 100}%) scale(${s})`;

(window as any).frameAt = frameAt; (window as any).TOTAL = TOTAL; (window as any).toTransform = toTransform;
