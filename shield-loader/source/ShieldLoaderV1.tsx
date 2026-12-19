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
 * v1. Loop: shield → circle → spinner orbit → key → circle → spinner orbit → shield.
 */
const POLAR = CIRCLE.map(([x, y]) => ({
  a: Math.atan2(y - CY, x - CX),
  r: Math.hypot(x - CX, y - CY),
}));

type Step =
  | { kind: "hold"; shape: Pt[]; ms: number }
  | { kind: "morph"; from: Pt[]; to: Pt[]; ms: number }
  | { kind: "orbit"; ms: number };

const MORPH = 950;
const ORBIT = 2600;
const ORBIT_LAPS = 2;
// Share of the orbit spent on start delays. Higher = tighter comet at full
// speed (≈0.23 piles every dot onto one spot); lower = looser, more even ring.
const CHASE = 0.17;
const HOLD = 1300;

const TIMELINE: Step[] = [
  { kind: "hold", shape: SHIELD, ms: HOLD },
  { kind: "morph", from: SHIELD, to: CIRCLE, ms: MORPH },
  { kind: "orbit", ms: ORBIT },
  { kind: "morph", from: CIRCLE, to: KEY, ms: MORPH },
  { kind: "hold", shape: KEY, ms: HOLD },
  { kind: "morph", from: KEY, to: CIRCLE, ms: MORPH },
  { kind: "orbit", ms: ORBIT },
  { kind: "morph", from: CIRCLE, to: SHIELD, ms: MORPH },
];
const TOTAL = TIMELINE.reduce((sum, s) => sum + s.ms, 0);

const STAGGER = 0.28; // share of a morph spent on the ripple delay

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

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
  const p = t / step.ms;

  if (step.kind === "hold") {
    return step.shape.map(([x, y]) => ({ x, y, s: 1 }));
  }

  if (step.kind === "morph") {
    return step.from.map(([x0, y0], i) => {
      const delay = (ringIndex[i] / 17) * STAGGER;
      const local = clamp01((p - delay) / (1 - STAGGER));
      const e = easeInOutCubic(local);
      const [x1, y1] = step.to[i];
      return {
        x: x0 + (x1 - x0) * e,
        y: y0 + (y1 - y0) * e,
        s: 1 - 0.18 * Math.sin(Math.PI * local), // dots shrink a little mid-flight
      };
    });
  }

  // Orbit, Windows-spinner style: every dot runs ORBIT_LAPS full laps on the
  // same slow–fast–slow curve, each starting a little later than the dot behind
  // it. At speed the later dots fall back onto the earlier ones, so the ring
  // bunches into a chasing comet, then spreads back out into the even circle.
  return POLAR.map(({ a, r }, i) => {
    const delay = (ringIndex[i] / 17) * CHASE;
    const local = clamp01((p - delay) / (1 - CHASE));
    const angle = a + easeInOutSine(local) * Math.PI * 2 * ORBIT_LAPS;
    return {
      x: CX + r * Math.cos(angle),
      y: CY + r * Math.sin(angle),
      s: 1 - 0.22 * Math.sin(Math.PI * local), // a touch smaller while racing
    };
  });
}

const toTransform = ({ x, y, s }: { x: number; y: number; s: number }) =>
  // translate % is relative to the dot itself, so divide by the dot size
  `translate(${(x / DOT) * 100}%, ${(y / DOT) * 100}%) scale(${s})`;

export default function ShieldLoaderV1({ label = "Loading" }: { label?: string }) {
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
      <div className={styles.screen} />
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
