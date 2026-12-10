import type { TextTone } from '@shiftshape/core';

/** Tone to colour, as a CSS value from the Brutal palette. */
export const toneColor: Record<TextTone, string> = {
  default: 'var(--b-ink)',
  muted: 'var(--b-muted)',
  subtle: 'color-mix(in oklab, var(--b-muted) 70%, var(--b-paper))',
  accent: 'var(--b-accent-ink)',
  positive: 'var(--b-positive-ink)',
  warning: 'var(--b-warning-ink)',
  critical: 'var(--b-critical-ink)',
};

/** Truncate: true = one line, n = clamp n lines. Returns data attrs plus the clamp variable. */
export function clampProps(truncate: boolean | number | undefined) {
  if (!truncate) return { attrs: {}, style: {} };
  const lines = truncate === true ? 1 : Math.max(1, Math.floor(truncate));
  return {
    attrs: { 'data-truncate': lines === 1 ? 'one' : 'clamp' },
    style: { '--b-lines': lines } as Record<string, number>,
  };
}
