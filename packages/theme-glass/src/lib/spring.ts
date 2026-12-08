/**
 * Apple-style springs as CSS `linear()` easing curves.
 *
 * SwiftUI describes a spring by `response` (seconds for one undamped period,
 * so stiffness k = (2π / response)²) and `dampingFraction` ζ (1 = critically
 * damped, < 1 overshoots). We solve the closed-form unit step response of
 * x'' + 2ζω₀x' + ω₀²x = ω₀² (mass 1, from rest, target 1) and sample it.
 *
 *   spring(0.35, 0.8)  -> { easing: 'linear(0, 0.0912, ...)', duration: 640 }
 *   el.style.transition = `transform ${s.duration}ms ${s.easing}`;
 *
 * `duration` is the settle time (|x - 1| < 0.2 % from then on), in ms. Use it
 * as the CSS duration together with `easing`; the curve already contains the
 * overshoot, so never combine it with another easing function.
 *
 * Presets mirror SwiftUI's `.smooth` (0.5, 1), `.snappy` (0.5, 0.85) and
 * `.bouncy` (0.5, 0.7) plus the shorter control-level springs used in
 * tokens.css as --gl-spring-* / --gl-dur-*.
 *
 * Source: Apple WWDC23 "Animate with springs" (response / dampingFraction
 * model, .smooth/.snappy/.bouncy); the math is the standard damped oscillator.
 */
export interface SpringCurve {
  /** CSS `linear(...)` easing. */
  easing: string;
  /** Settle time in ms. */
  duration: number;
  /** Peak overshoot beyond the target as a fraction (0.08 = 8 %). */
  overshoot: number;
}

export function springPosition(t: number, response: number, damping: number): number {
  const w0 = (2 * Math.PI) / response;
  const z = damping;
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  }
  if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(z * z - 1);
  return 1 - Math.exp(-z * w0 * t) * (Math.cosh(wd * t) + ((z * w0) / wd) * Math.sinh(wd * t));
}

export function spring(response: number, dampingFraction: number, maxPoints = 48): SpringCurve {
  // Find the settle time by scanning forward at 1 ms.
  let settle = response;
  for (let ms = 0; ms < 6000; ms++) {
    if (Math.abs(springPosition(ms / 1000, response, dampingFraction) - 1) > 0.002) settle = (ms + 1) / 1000;
  }
  const n = Math.min(maxPoints, Math.max(12, Math.round(settle * 60)));
  const pts: number[] = [];
  let overshoot = 0;
  for (let i = 0; i <= n; i++) {
    const x = springPosition((settle * i) / n, response, dampingFraction);
    overshoot = Math.max(overshoot, x - 1);
    pts.push(i === n ? 1 : Math.round(x * 10000) / 10000);
  }
  pts[0] = 0;
  return { easing: `linear(${pts.join(', ')})`, duration: Math.round(settle * 1000), overshoot: Math.max(0, overshoot) };
}

export const springPresets = {
  smooth: [0.5, 1],
  snappy: [0.5, 0.85],
  bouncy: [0.5, 0.7],
  /** Toggle thumbs, segmented thumb. */
  control: [0.35, 0.8],
  /** Press release, small state changes. */
  quick: [0.25, 0.9],
} as const;

/** CSS custom property declarations for every preset, e.g. for a style attribute. */
export function springVars(prefix = '--gl'): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, [r, z]] of Object.entries(springPresets)) {
    const s = spring(r, z);
    out[`${prefix}-spring-${name}`] = s.easing;
    out[`${prefix}-dur-${name}`] = `${s.duration}ms`;
  }
  return out;
}
