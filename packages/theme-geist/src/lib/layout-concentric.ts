/**
 * Rule 12 (docs/LAYOUT-CONTEXT.md): concentric corners for nested surfaces. Reuse this in Card.
 *
 * Every Surface and Card sets --ss-surface-radius and --ss-surface-padding on its root. A nested
 * one with no explicit radius uses max(--ss-radius-sm, parent radius - parent padding).
 *
 * A custom property cannot read its own parent's value of the same name on the same element, so
 * each depth parity exports the inner radius under its own name (--geist-in-0 / --geist-in-1) and
 * reads the other one. Surfaces that export nothing (`exports: false`, e.g. radius none/full or a
 * base surface) reset it to `initial`, so their children fall back to the variant default.
 *
 * Same pattern as theme-glass/src/lib/layout-concentric.ts, without the squircle scale factor.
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
  /** False for radius none/full: children use their own default. */
  exports?: boolean;
  /** False for surfaces that keep their own radius (floating overlays). */
  reads?: boolean;
}

export function concentric(i: ConcentricInput): CSSProperties {
  const mine = (i.parentDepth + 1) % 2;
  const radius = i.explicit ?? (i.reads === false ? i.fallback : `var(--geist-in-${1 - mine}, ${i.fallback})`);
  return {
    '--ss-surface-radius': radius,
    '--ss-surface-padding': i.padding,
    [`--geist-in-${mine}`]:
      i.exports === false ? 'initial' : 'max(var(--ss-radius-sm), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
    borderRadius: 'var(--ss-surface-radius)',
  } as CSSProperties;
}
