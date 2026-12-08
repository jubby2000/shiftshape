/**
 * Spring -> CSS `linear()` helper.
 *
 * Usage:
 *   import { spring, springs, motionVars } from './lib/spring';
 *   const { easing, duration } = spring(380, 0.8);   // stiffness, damping ratio
 *   // easing   = "linear(0, 0.0123, ... 1)"   (overshoot > 1 is kept, that is the bounce)
 *   // duration = "612ms"                       (time until the spring settles within 0.2%)
 *   el.style.transition = `transform ${duration} ${easing}`;
 *
 * The theme Root writes these as CSS variables (see motionVars()):
 *   --md-sys-motion-spatial-{fast|default|slow}-easing / -duration   (moves, size, shape: may overshoot)
 *   --md-sys-motion-effects-{fast|default|slow}-easing / -duration   (color, opacity: no overshoot)
 * Use `transition: transform var(--md-sys-motion-spatial-default-duration) var(--md-sys-motion-spatial-default-easing)`.
 *
 * Source of the numbers: AndroidX Compose Material3 `tokens/ExpressiveMotionTokens.kt`
 * (SpringFast/Default/Slow x Spatial/Effects Damping + Stiffness) and `MotionScheme.expressive()`.
 *   spatial fast    stiffness 800  damping 0.6
 *   spatial default stiffness 380  damping 0.8
 *   spatial slow    stiffness 200  damping 0.8
 *   effects fast    stiffness 3800 damping 1.0
 *   effects default stiffness 1600 damping 1.0
 *   effects slow    stiffness 800  damping 1.0
 * Standard scheme (expressiveness="baseline") uses StandardMotionTokens:
 *   spatial 1400/0.9, 700/0.9, 300/0.9 ; effects 3800/1, 1600/1, 800/1.
 *
 * Model: unit mass, c = 2 * zeta * sqrt(k), step response from 0 to 1 with zero initial velocity,
 * same as Compose's `spring(dampingRatio, stiffness)` (mass is 1 there too).
 *
 * shortcut: one `linear()` per spring is sampled at a fixed ~60 Hz resolution, enough for UI, not exact.
 */

export interface Spring {
  easing: string;
  duration: string;
  /** Seconds. */
  seconds: number;
}

/** Position of a unit-mass spring (0 -> 1, no initial velocity) at time t seconds. */
function position(k: number, zeta: number, t: number): number {
  const w0 = Math.sqrt(k);
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const s = w0 * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * w0 + s;
  const r2 = -zeta * w0 - s;
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

const round = (n: number) => Math.round(n * 10000) / 10000;

export function spring(stiffness: number, damping: number, threshold = 0.002): Spring {
  const step = 1 / 60;
  // Find the settle time: last moment the response is outside +-threshold of 1.
  let settle = step;
  for (let t = 0; t < 10; t += step / 2) {
    if (Math.abs(position(stiffness, damping, t) - 1) > threshold) settle = t;
  }
  settle += step;
  const n = Math.max(8, Math.min(90, Math.ceil(settle / step)));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const v = i === n ? 1 : position(stiffness, damping, (i / n) * settle);
    pts.push(String(i === 0 ? 0 : round(v)));
  }
  return { easing: `linear(${pts.join(', ')})`, duration: `${Math.round(settle * 1000)}ms`, seconds: settle };
}

export type SpringName = 'spatial-menu' | 'spatial-fast' | 'spatial-default' | 'spatial-slow' | 'effects-fast' | 'effects-default' | 'effects-slow';

const EXPRESSIVE: Record<SpringName, [number, number]> = {
  // Not an M3 token: the fast spatial spring (stiffness 800) with damping 0.85 (overshoot ~0.6% instead of ~9.5%) for
  // menu and popover surfaces, which in M3 Expressive grow with almost no visible bounce.
  'spatial-menu': [800, 0.85],
  'spatial-fast': [800, 0.6],
  'spatial-default': [380, 0.8],
  'spatial-slow': [200, 0.8],
  'effects-fast': [3800, 1],
  'effects-default': [1600, 1],
  'effects-slow': [800, 1],
};
const STANDARD: Record<SpringName, [number, number]> = {
  'spatial-menu': [1400, 0.9],
  'spatial-fast': [1400, 0.9],
  'spatial-default': [700, 0.9],
  'spatial-slow': [300, 0.9],
  'effects-fast': [3800, 1],
  'effects-default': [1600, 1],
  'effects-slow': [800, 1],
};

export const springs = (expressive = true): Record<SpringName, Spring> => {
  const src = expressive ? EXPRESSIVE : STANDARD;
  return Object.fromEntries(Object.entries(src).map(([k, [s, d]]) => [k, spring(s, d)])) as Record<SpringName, Spring>;
};

/** CSS custom properties for all six motion tokens. */
export function motionVars(expressive = true): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, s] of Object.entries(springs(expressive))) {
    out[`--md-sys-motion-${name}-easing`] = s.easing;
    out[`--md-sys-motion-${name}-duration`] = s.duration;
  }
  return out;
}
