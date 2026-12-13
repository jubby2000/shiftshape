import { componentGroups } from '@shiftshape/core';

/** Long-form documentation pages (apps/catalog/docs/pages). */
export const docPages = ['GettingStarted', 'Theming', 'LayoutGuide', 'AiTools', 'ThemeAuthoring', 'Themes', 'Types'] as const;

/** Theme-neutral layout primitives from core/layout.tsx, plus the layout rules page. */
export const layoutPrimitives = ['LayoutRules', 'Box', 'Row', 'Column', 'Grid', 'Spacer', 'Container', 'HeadingGroup'] as const;

/** Other theme-neutral core components with a catalog page. */
export const coreOnly = ['AppShell', 'ColorSchemeToggle', 'FileField', 'Stat', 'Timeline', 'CodeBlock', 'BulletList', 'DescriptionList', 'Disclosure'] as const;

/** Full-screen app examples, rendered edge to edge without the demo page header. */
export const examples = ['Mail', 'Workspace'] as const;

/** Display titles where the URL name is not the title. */
export const pageTitles: Record<string, string> = {
  GettingStarted: 'Getting started',
  AiTools: 'AI tools',
  Theming: 'Theming',
  LayoutGuide: 'Layout',
  ThemeAuthoring: 'Writing a theme',
  Themes: 'Themes',
  Types: 'Shared types',
  LayoutRules: 'Layout rules',
};

/** Where each core-only page sits in the sidebar. */
const coreOnlyGroup: Record<(typeof coreOnly)[number], string> = {
  AppShell: 'App shell',
  ColorSchemeToggle: 'Actions',
  FileField: 'Text input',
  Stat: 'Data display',
  Timeline: 'Data display',
  CodeBlock: 'Layout',
  BulletList: 'Layout',
  DescriptionList: 'Layout',
  Disclosure: 'Data display',
};
const extraByGroup: Record<string, readonly string[]> = { Layout: layoutPrimitives };
for (const [name, group] of Object.entries(coreOnlyGroup)) extraByGroup[group] = [...(extraByGroup[group] ?? []), name];

/** Catalog sidebar: Docs, Examples, then the contract groups (core-only pages added first). */
export const catalogGroups: Record<string, string[]> = {
  Docs: [...docPages],
  Examples: [...examples],
  ...Object.fromEntries(Object.entries(componentGroups).map(([g, names]) => [g, [...(extraByGroup[g] ?? []), ...names]])),
};

export const catalogNames: string[] = Object.values(catalogGroups).flat();
