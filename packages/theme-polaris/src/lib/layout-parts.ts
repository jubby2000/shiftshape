import type { CSSProperties } from 'react';
import type { TextTone } from '@shapeshift/core';

/** Tone to a Polaris colour. accent uses Polaris' link blue; the brand accent is for fills only. */
export const toneColor: Record<TextTone, string> = {
  default: 'var(--p-color-text)',
  muted: 'var(--p-color-text-secondary)',
  subtle: 'var(--p-color-icon-secondary)',
  accent: 'var(--p-color-text-link)',
  positive: 'var(--p-color-text-success)',
  warning: 'var(--p-color-text-warning)',
  critical: 'var(--p-color-text-critical)',
};

/** truncate: true = one line, n = clamp n lines. Returns data attrs plus the clamp variable. */
export function clampProps(truncate: boolean | number | undefined) {
  if (!truncate) return { attrs: {}, style: {} };
  const lines = truncate === true ? 1 : Math.max(1, Math.floor(truncate));
  return {
    attrs: { 'data-truncate': lines === 1 ? 'one' : 'clamp' },
    style: { '--pl-lines': lines } as CSSProperties,
  };
}

export interface ConcentricInput {
  /** useLayout().depth of the parent. */
  parentDepth: number;
  /** CSS length used when no parent exports a radius (the variant's default). */
  fallback: string;
  /** CSS length when the radius prop is set; it always wins. */
  explicit?: string;
  /** CSS length of this surface's padding. */
  padding: string;
  /** False for radius none/full and for base: children use their own default. */
  exports?: boolean;
  /** False for base and floating, which keep their own radius. */
  reads?: boolean;
}

/**
 * Rule 12 (docs/LAYOUT-CONTEXT.md): nested surface corner = max(--ss-radius-sm, parent radius - parent padding).
 * A custom property cannot read its parent's value of the same name on the same element, so depth
 * parity picks the name: each surface exports under --pl-in-0 or --pl-in-1 and reads the other.
 * Any component (Card, Dialog...) can call this to join the chain.
 */
export function concentric(i: ConcentricInput): CSSProperties {
  const mine = (i.parentDepth + 1) % 2;
  const radius = i.explicit ?? (i.reads === false ? i.fallback : `var(--pl-in-${1 - mine}, ${i.fallback})`);
  return {
    '--ss-surface-radius': radius,
    '--ss-surface-padding': i.padding,
    [`--pl-in-${mine}`]:
      i.exports === false ? 'initial' : 'max(var(--ss-radius-sm), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
    borderRadius: 'var(--ss-surface-radius)',
  } as CSSProperties;
}
