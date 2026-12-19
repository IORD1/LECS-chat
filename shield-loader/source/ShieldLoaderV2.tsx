"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./ShieldLoader.module.css";
import {
  CIRCLE,
  CX,
  CY,
  DOT,
  FRAME,
  KEY,
  ringIndex,
  SHIELD,
  type Pt,
} from "./shieldLoaderShapes";

/**
 * The 18-dot mark from the Portfolio Figma file.
 * v2. Loop: shield → spinner → key → spinner → shield.
 *
 * There is no resting circle: each dot peels off its shape already moving
 * clockwise, races round the ring as a Windows-style chasing comet, and peels
 * straight into its spot in the next shape. Every dot only ever moves clockwise.
 */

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

export default function ShieldLoaderV2({ label = "Loading" }: { label?: string }) {
  const dots = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      frameAt(now - start).forEach((f, i) => {
        const el = dots.current[i];
        if (el) el.style.transform = toTransform(f);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={styles.frame} role="img" aria-label={label}>
      <div className={styles.bezel}>
        <Image
          src="/shield-loader/bezel.png"
          alt=""
          width={FRAME}
          height={FRAME}
          className={styles.bezelImage}
        />
      </div>
      <Image
        src="/shield-loader/notch.svg"
        alt=""
        width={145}
        height={32.5}
        className={styles.notch}
      />
      <div className={`${styles.screen} ${styles.screenGradient}`} />
      {SHIELD.map((pt, i) => (
        <Image
          key={i}
          ref={(el) => {
            dots.current[i] = el;
          }}
          src="/shield-loader/dot.svg"
          alt=""
          width={DOT}
          height={DOT}
          className={styles.dot}
          style={{ transform: toTransform({ x: pt[0], y: pt[1], s: 1 }) }}
        />
      ))}
    </div>
  );
}
