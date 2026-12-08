'use client';
/**
 * Layout context: where a component sits (page, surface, toolbar), how deep,
 * and how dense. Layout components and core wrappers read it to choose
 * defaults. See docs/LAYOUT-CONTEXT.md for the rules.
 */
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Space } from './layout';

export interface LayoutContextValue {
  region: 'page' | 'surface' | 'toolbar';
  /** Surfaces deep (0 on the page). */
  depth: number;
  /** Columns deep inside the current region. */
  stack: number;
  density: 'regular' | 'compact';
  /** The nearest layout parent: a Column stretches its children, a Row does not. */
  parent: 'none' | 'row' | 'column';
}

const root: LayoutContextValue = { region: 'page', depth: 0, stack: 0, density: 'regular', parent: 'none' };
const Ctx = createContext<LayoutContextValue>(root);

export function useLayout(): LayoutContextValue {
  return useContext(Ctx);
}

export function LayoutProvider({ value, children }: { value: LayoutContextValue; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Enter a surface: depth + 1, stack reset. */
export function SurfaceRegion({ children }: { children: ReactNode }) {
  const parent = useLayout();
  const value = useMemo<LayoutContextValue>(
    () => ({ region: 'surface', depth: parent.depth + 1, stack: 0, density: parent.density, parent: 'none' }),
    [parent.depth, parent.density],
  );
  return <LayoutProvider value={value}>{children}</LayoutProvider>;
}

/** Enter a compact region (Toolbar, Table). */
export function CompactRegion({ children, region }: { children: ReactNode; region?: 'toolbar' }) {
  const parent = useLayout();
  const value = useMemo<LayoutContextValue>(
    () => ({ ...parent, region: region ?? parent.region, density: 'compact', parent: 'none' }),
    [parent, region],
  );
  return <LayoutProvider value={value}>{children}</LayoutProvider>;
}

/** Reset to page layout, e.g. inside a full-screen overlay. */
export function LayoutRegion({ region, children }: { region: 'page'; children: ReactNode }) {
  void region;
  return <LayoutProvider value={root}>{children}</LayoutProvider>;
}

/* ------------------------------------------------------------ rule tables */

/** Rules 1-5: default Column gap. */
export function columnGap(ctx: LayoutContextValue): Space {
  if (ctx.region === 'toolbar') return '2xs';
  if (ctx.region === 'surface') return ctx.stack === 0 ? 'md' : 'sm';
  return ctx.stack === 0 ? 'xl' : ctx.stack === 1 ? 'md' : 'sm';
}

/** Rules 8, 10: default Row gap. */
export function rowGap(ctx: LayoutContextValue): Space {
  return ctx.region === 'toolbar' ? '2xs' : 'sm';
}

/** Rule 11: default Surface padding by depth (ctx is the parent's context). */
export function surfacePadding(parent: LayoutContextValue): Space {
  return parent.depth === 0 ? 'lg' : parent.depth === 1 ? 'md' : 'sm';
}
