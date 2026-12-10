import { componentGroups } from '@shiftshape/core';

/** Long-form documentation pages (apps/catalog/docs/pages). */
export const docPages = ['GettingStarted', 'Theming', 'LayoutGuide', 'ThemeAuthoring', 'Themes', 'Types'] as const;

/** Theme-neutral layout primitives from core/layout.tsx, plus the layout rules page. */
export const layoutPrimitives = ['LayoutRules', 'Box', 'Row', 'Column', 'Grid', 'Spacer', 'Container'] as const;

/** Other theme-neutral core components with a catalog page. */
export const coreOnly = ['AppShell'] as const;

/** Full-screen app examples, rendered edge to edge without the demo page header. */
export const examples = ['Mail', 'Workspace'] as const;

/** Display titles where the URL name is not the title. */
export const pageTitles: Record<string, string> = {
  GettingStarted: 'Getting started',
  Theming: 'Theming',
  LayoutGuide: 'Layout',
  ThemeAuthoring: 'Writing a theme',
  Themes: 'Themes',
  Types: 'Shared types',
  LayoutRules: 'Layout rules',
};

const extraByGroup: Record<string, readonly string[]> = { Layout: layoutPrimitives, 'App shell': coreOnly };

/** Catalog sidebar: Docs, Examples, then the contract groups (core-only pages added first). */
export const catalogGroups: Record<string, string[]> = {
  Docs: [...docPages],
  Examples: [...examples],
  ...Object.fromEntries(Object.entries(componentGroups).map(([g, names]) => [g, [...(extraByGroup[g] ?? []), ...names]])),
};

export const catalogNames: string[] = Object.values(catalogGroups).flat();
