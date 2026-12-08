import type { CSSProperties } from 'react';

/**
 * Rule 12 (concentric corners). A Surface or Card at layout depth d sets, on its root:
 *   --ss-surface-radius   its resolved corner
 *   --ss-surface-padding  its resolved padding
 *   --ss-ir-<d>           the corner a nested surface should use: max(radius-sm, radius - padding)
 * A custom property cannot read the parent's value of the same name once the element redefines it
 * (that would be a cycle), so each depth publishes under its own name and a child reads the nearest
 * shallower one. Dialog, Sheet and Popover add depth without publishing, hence the fallback chain.
 * --_r (set by the variant class) holds the default corner for a top-level surface.
 */
export function concentricStyle(parentDepth: number, explicitRadius: string | undefined, padding: string | undefined): CSSProperties {
  const d = parentDepth + 1;
  let radius = 'var(--_r)';
  for (let i = 1; i < d; i++) radius = `var(--ss-ir-${i}, ${radius})`;
  const s: Record<string, string> = {
    '--ss-surface-radius': explicitRadius ?? radius,
    '--ss-surface-padding': padding ?? '0px',
    [`--ss-ir-${d}`]: 'max(var(--ss-radius-sm, 8px), calc(var(--ss-surface-radius) - var(--ss-surface-padding)))',
  };
  return s as CSSProperties;
}
