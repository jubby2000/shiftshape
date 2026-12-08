'use client';
/**
 * Layout primitives: Box, Row, Column, Grid, Spacer, Container.
 *
 * These are theme-neutral components. They take only named steps (never raw
 * pixel or color values) and read each step from a CSS variable that the active
 * theme defines, so the same layout code gets the spacing, radii and widths of
 * the active theme:
 *
 *   --ss-space-{none,3xs,2xs,xs,sm,md,lg,xl,2xl,3xl}
 *   --ss-radius-{none,sm,md,lg,xl,full}
 *   --ss-container-{sm,md,lg,xl}
 *   --ss-column-{xs,sm,md,lg,xl}   (Grid minimum column widths)
 *   --ss-border-color, --ss-border-width
 *
 * Each variable has a fallback here, so layout still works under a theme that
 * has not defined them.
 *
 * Themed counterparts that change look (not just numbers) are Surface, Text and
 * Heading; those live in the component contract and every theme implements them.
 */
import { createElement, forwardRef, type CSSProperties, type ReactNode } from 'react';

export const spaceSteps = ['none', '3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const;
export type Space = (typeof spaceSteps)[number];
export type Radius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type ColumnWidth = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Fallbacks: a 4px-based scale, used only if the theme does not set the variable. */
const spaceFallback: Record<Space, string> = {
  none: '0px', '3xs': '2px', '2xs': '4px', xs: '8px', sm: '12px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px', '3xl': '64px',
};
const radiusFallback: Record<Radius, string> = { none: '0px', sm: '4px', md: '8px', lg: '12px', xl: '20px', full: '9999px' };
const containerFallback: Record<Exclude<ContainerSize, 'full'>, string> = { sm: '640px', md: '840px', lg: '1080px', xl: '1320px' };
const columnFallback: Record<ColumnWidth, string> = { xs: '140px', sm: '200px', md: '260px', lg: '320px', xl: '400px' };

export const space = (s: Space) => (s === 'none' ? '0px' : `var(--ss-space-${s}, ${spaceFallback[s]})`);
export const radius = (r: Radius) => (r === 'none' ? '0px' : `var(--ss-radius-${r}, ${radiusFallback[r]})`);

type Tag =
  | 'div' | 'span' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'main' | 'nav'
  | 'ul' | 'ol' | 'li' | 'form' | 'fieldset' | 'label';

export interface BoxProps {
  children?: ReactNode;
  /** Element to render. Default 'div'. */
  as?: Tag;
  padding?: Space;
  paddingX?: Space;
  paddingY?: Space;
  paddingTop?: Space;
  paddingBottom?: Space;
  paddingStart?: Space;
  paddingEnd?: Space;
  radius?: Radius;
  /** Theme hairline border. */
  border?: boolean;
  width?: 'auto' | 'full' | 'fit';
  height?: 'auto' | 'full' | 'fit';
  /** Flex child behavior inside Row / Column. */
  grow?: boolean;
  shrink?: boolean;
  /** Clip overflowing content; 'auto' scrolls. */
  overflow?: 'visible' | 'hidden' | 'auto';
  /** Escape hatch for app styles. Not used by themes. */
  className?: string;
  id?: string;
  role?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

function boxStyle(p: BoxProps): CSSProperties {
  const s: CSSProperties = { boxSizing: 'border-box', minWidth: 0 };
  if (p.padding) s.padding = space(p.padding);
  if (p.paddingX) s.paddingInline = space(p.paddingX);
  if (p.paddingY) s.paddingBlock = space(p.paddingY);
  if (p.paddingTop) s.paddingBlockStart = space(p.paddingTop);
  if (p.paddingBottom) s.paddingBlockEnd = space(p.paddingBottom);
  if (p.paddingStart) s.paddingInlineStart = space(p.paddingStart);
  if (p.paddingEnd) s.paddingInlineEnd = space(p.paddingEnd);
  if (p.radius) s.borderRadius = radius(p.radius);
  if (p.border) s.border = 'var(--ss-border-width, 1px) solid var(--ss-border-color, color-mix(in srgb, currentColor 18%, transparent))';
  const size = { auto: 'auto', full: '100%', fit: 'fit-content' } as const;
  if (p.width) s.width = size[p.width];
  if (p.height) s.height = size[p.height];
  if (p.grow) s.flexGrow = 1;
  if (p.shrink === false) s.flexShrink = 0;
  if (p.overflow) s.overflow = p.overflow;
  return s;
}

const boxKeys = new Set([
  'children', 'as', 'padding', 'paddingX', 'paddingY', 'paddingTop', 'paddingBottom', 'paddingStart', 'paddingEnd',
  'radius', 'border', 'width', 'height', 'grow', 'shrink', 'overflow', 'className',
  'gap', 'rowGap', 'columnGap', 'align', 'justify', 'wrap', 'reverse', 'columns', 'minColumnWidth', 'size',
]);

/** Pass through id, role and aria-* only. */
function domProps(p: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const k in p) if (!boxKeys.has(k)) out[k] = p[k];
  return out;
}

function render(p: BoxProps, extra: CSSProperties, ref: unknown, dataName: string) {
  return createElement(
    p.as ?? 'div',
    { ...domProps(p as Record<string, unknown>), ref, className: p.className, 'data-ss-layout': dataName, style: { ...boxStyle(p), ...extra } },
    p.children,
  );
}

export const Box = forwardRef<HTMLElement, BoxProps>(function Box(p, ref) {
  return render(p, {}, ref, 'box');
});

export interface StackProps extends BoxProps {
  /** Space between children. Default 'sm'. */
  gap?: Space;
  /** Cross-axis alignment. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** Main-axis distribution. */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
  reverse?: boolean;
}

const alignMap = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' } as const;
const justifyMap = {
  start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around', evenly: 'space-evenly',
} as const;

function stack(p: StackProps, dir: 'row' | 'column'): CSSProperties {
  return {
    display: 'flex',
    flexDirection: p.reverse ? (`${dir}-reverse` as const) : dir,
    gap: space(p.gap ?? 'sm'),
    alignItems: p.align ? alignMap[p.align] : dir === 'row' ? 'center' : 'stretch',
    justifyContent: p.justify ? justifyMap[p.justify] : undefined,
    flexWrap: p.wrap ? 'wrap' : undefined,
  };
}

/** Children in a horizontal line. Aligns centers by default. */
export const Row = forwardRef<HTMLElement, StackProps>(function Row(p, ref) {
  return render(p, stack(p, 'row'), ref, 'row');
});

/** Children stacked vertically. Stretches children by default. */
export const Column = forwardRef<HTMLElement, StackProps>(function Column(p, ref) {
  return render(p, stack(p, 'column'), ref, 'column');
});

export interface GridProps extends BoxProps {
  /** A fixed column count. */
  columns?: number;
  /** Or: as many columns as fit, each at least this wide (ignored when columns is set). */
  minColumnWidth?: ColumnWidth;
  gap?: Space;
  rowGap?: Space;
  columnGap?: Space;
  align?: 'start' | 'center' | 'end' | 'stretch';
}

export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(p, ref) {
  const min = p.minColumnWidth ?? 'md';
  return render(
    p,
    {
      display: 'grid',
      gridTemplateColumns: p.columns
        ? `repeat(${p.columns}, minmax(0, 1fr))`
        : `repeat(auto-fill, minmax(min(100%, var(--ss-column-${min}, ${columnFallback[min]})), 1fr))`,
      gap: space(p.gap ?? 'md'),
      rowGap: p.rowGap ? space(p.rowGap) : undefined,
      columnGap: p.columnGap ? space(p.columnGap) : undefined,
      alignItems: p.align ? alignMap[p.align] : undefined,
    },
    ref,
    'grid',
  );
});

/** Flexible gap inside Row / Column: pushes siblings apart. With size, a fixed gap. */
export function Spacer({ size }: { size?: Space }) {
  return (
    <span
      aria-hidden
      data-ss-layout="spacer"
      style={size ? { flex: 'none', inlineSize: space(size), blockSize: space(size) } : { flex: '1 1 0', minWidth: 0, minHeight: 0 }}
    />
  );
}

export interface ContainerProps extends BoxProps {
  /** Max content width. Default 'lg'. */
  size?: ContainerSize;
}

/** Centered page area with a max width and side padding. */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container(p, ref) {
  const size = p.size ?? 'lg';
  return render(
    { paddingX: 'md', ...p },
    {
      width: '100%',
      maxWidth: size === 'full' ? 'none' : `var(--ss-container-${size}, ${containerFallback[size]})`,
      marginInline: 'auto',
    },
    ref,
    'container',
  );
});
