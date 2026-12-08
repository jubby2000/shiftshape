/**
 * Layout helpers shared by Surface, Text and Heading (and reusable by Card, Badge, Alert...).
 *
 *  - toneColor   TextTone -> Geist colour. Default/muted/subtle use the gray text steps (1000/900/800);
 *                accent is blue-900 (the "link" step), positive green-900, warning amber-900,
 *                critical red-900: the 900 step is Geist's text-on-background step for every scale.
 *  - clampProps  truncate prop -> data attribute plus the --geist-lines variable used by layout.css.
 */
import type { TextTone } from '@shapeshift/core';

export const toneColor: Record<TextTone, string> = {
  default: 'var(--ds-gray-1000)',
  muted: 'var(--ds-gray-900)',
  subtle: 'var(--ds-gray-800)',
  accent: 'var(--ds-blue-900)',
  positive: 'var(--ds-green-900)',
  warning: 'var(--ds-amber-900)',
  critical: 'var(--ds-red-900)',
};

export function clampProps(truncate: boolean | number | undefined) {
  if (!truncate) return { attrs: {}, style: {} };
  const lines = truncate === true ? 1 : Math.max(1, Math.floor(truncate));
  return {
    attrs: { 'data-truncate': lines === 1 ? 'one' : 'clamp' },
    style: { '--geist-lines': lines } as Record<string, number>,
  };
}
