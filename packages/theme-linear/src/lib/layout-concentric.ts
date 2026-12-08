import type { CSSProperties } from 'react';

/**
 * Rule 12 (concentric corners). Same trick as theme-material: a Surface at layout depth d sets
 *   --ss-surface-radius   its corner (explicit radius, else the nearest shallower surface's inner
 *                         corner, else the variant default in --_r)
 *   --ss-surface-padding  its padding
 *   --ss-ir-<d>           the corner a nested surface uses: max(radius-sm, radius - padding)
 * Each depth publishes under its own name because a custom property cannot read its own parent's
 * value under the same name. Dialog / Sheet / Popover add depth without publishing; the fallback
 * chain skips them. Reuse from other Linear groups (Card) with the same signature.
 */
export function concentricStyle(parentDepth: number, explicitRadius: string | undefined, padding: string | undefined): CSSProperties {
  const d = parentDepth + 1;
  let radius = 'var(--_r)';
  for (let i = 1; i < d; i++) radius = `var(--ss-ir-${i}, ${radius})`;
  return {
    '--ss-surface-radius': explicitRadius ?? radius,
    '--ss-surface-padding': padding ?? '0px',
    [`--ss-ir-${d}`]: 'max(var(--ss-radius-sm), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
  } as CSSProperties;
}
