import { componentGroups } from '@shapeshift/core';

/** Theme-neutral layout primitives from core/layout.tsx, plus the layout rules page. */
export const layoutPrimitives = ['LayoutRules', 'Box', 'Row', 'Column', 'Grid', 'Spacer', 'Container'] as const;

/** Full-screen app examples, rendered edge to edge without the demo page header. */
export const examples = ['Mail', 'Workspace'] as const;

/** Catalog sidebar: Examples first, then the contract groups (layout primitives added to Layout). */
export const catalogGroups: Record<string, string[]> = {
  Examples: [...examples],
  ...Object.fromEntries(
    Object.entries(componentGroups).map(([g, names]) => [g, g === 'Layout' ? [...layoutPrimitives, ...names] : [...names]]),
  ),
};

export const catalogNames: string[] = Object.values(catalogGroups).flat();
