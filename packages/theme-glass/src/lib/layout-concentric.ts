/**
 * Rule 12 (docs/LAYOUT-CONTEXT.md): concentric corners for nested surfaces.
 *
 * Every Surface and Card sets --ss-surface-radius and --ss-surface-padding on its root.
 * A nested one with no explicit radius uses max(--ss-radius-sm, parent radius - parent padding).
 *
 * Radius values are already squircle-scaled (x --gl-k) CSS lengths. Concentric means the inner
 * edge is the parallel curve of the outer edge, and a parallel curve of a corner whose curve
 * spans R has a curve spanning R - p. So the subtraction is done on the scaled lengths, with
 * no extra --gl-k factor. (Subtracting p from the quoted radius and then scaling would take
 * p * 1.528 off and make the inner corner too tight.)
 *
 * A custom property cannot read its own parent's value on the same element, so each depth
 * parity exports the inner radius under its own name (--gl-in-0 / --gl-in-1) and reads the
 * other one. Surfaces with radius none or full, and the base variant, export nothing
 * (`initial`), so their children fall back to the variant default.
 */
import type { CSSProperties } from 'react';

export interface ConcentricInput {
  /** Layout depth of the parent (useLayout().depth). */
  parentDepth: number;
  /** CSS length used when no parent exports a radius (the variant's default). */
  fallback: string;
  /** CSS length when the radius is explicit; it always wins. */
  explicit?: string;
  /** CSS length of this surface's padding. */
  padding: string;
  /** False for radius none/full and for the base variant: children use their own default. */
  exports?: boolean;
  /** False for floating glass and base, which keep their own radius. */
  reads?: boolean;
}

export function concentric(i: ConcentricInput): CSSProperties {
  const mine = (i.parentDepth + 1) % 2;
  const radius = i.explicit ?? (i.reads === false ? i.fallback : `var(--gl-in-${1 - mine}, ${i.fallback})`);
  return {
    '--ss-surface-radius': radius,
    '--ss-surface-padding': i.padding,
    [`--gl-in-${mine}`]:
      i.exports === false ? 'initial' : 'max(var(--ss-radius-sm), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
    borderRadius: 'var(--ss-surface-radius)',
  } as CSSProperties;
}
