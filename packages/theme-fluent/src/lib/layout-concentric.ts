import type { CSSProperties } from 'react';

/**
 * Rule 12 (concentric corners). A Surface at layout depth d sets on its root:
 *   --ss-surface-radius   its resolved corner
 *   --ss-surface-padding  its resolved padding
 *   --ss-ir-<d>           the corner a nested surface uses: max(radius-sm, radius - padding)
 * A custom property cannot read its own name from the parent, so each depth publishes under its own
 * name and a child reads the nearest shallower one. --_r (from the variant class) is the default
 * corner of a top-level surface.
 */
export function concentricStyle(parentDepth: number, explicitRadius: string | undefined, padding: string | undefined): CSSProperties {
  const d = parentDepth + 1;
  let radius = 'var(--_r)';
  for (let i = 1; i < d; i++) radius = `var(--ss-ir-${i}, ${radius})`;
  return {
    '--ss-surface-radius': explicitRadius ?? radius,
    '--ss-surface-padding': padding ?? '0px',
    [`--ss-ir-${d}`]: 'max(var(--ss-radius-sm, 4px), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
  } as CSSProperties;
}
