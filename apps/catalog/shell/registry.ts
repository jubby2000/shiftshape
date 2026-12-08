import { componentGroups } from '@shapeshift/core';

/** Theme-neutral layout primitives from core/layout.tsx. Not part of the theme contract. */
export const layoutPrimitives = ['Box', 'Row', 'Column', 'Grid', 'Spacer', 'Container'] as const;

/** Catalog sidebar: the theme contract groups, with the layout primitives added to Layout. */
export const catalogGroups: Record<string, string[]> = Object.fromEntries(
  Object.entries(componentGroups).map(([g, names]) => [g, g === 'Layout' ? [...layoutPrimitives, ...names] : [...names]]),
);

export const catalogNames: string[] = Object.values(catalogGroups).flat();
