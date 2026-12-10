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
import {
  Children,
  Fragment,
  cloneElement,
  createElement,
  forwardRef,
  isValidElement,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { ComponentName } from './contract';
import { componentName } from './components';
import { LayoutProvider, columnGap, rowGap, useLayout, type LayoutContextValue } from './layout-context';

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
  | 'ul' | 'ol' | 'li' | 'dl' | 'dt' | 'dd' | 'p' | 'pre' | 'figure' | 'figcaption'
  | 'form' | 'fieldset' | 'label';

export interface BoxProps {
  /** Content of the box. */
  children?: ReactNode;
  /** Element to render. Default 'div'. */
  as?: Tag;
  /** Padding on all sides. */
  padding?: Space;
  /** Padding on the left and right (inline axis). */
  paddingX?: Space;
  /** Padding on the top and bottom (block axis). */
  paddingY?: Space;
  /** Padding on the top. */
  paddingTop?: Space;
  /** Padding on the bottom. */
  paddingBottom?: Space;
  /** Padding at the start edge (left in left-to-right text). */
  paddingStart?: Space;
  /** Padding at the end edge (right in left-to-right text). */
  paddingEnd?: Space;
  /** Corner radius step. */
  radius?: Radius;
  /** Theme hairline border. */
  border?: boolean;
  /** 'full' fills the parent, 'fit' shrinks to the content. */
  width?: 'auto' | 'full' | 'fit';
  /** 'full' fills the parent, 'fit' shrinks to the content. */
  height?: 'auto' | 'full' | 'fit';
  /** Flex child behavior inside Row / Column. */
  grow?: boolean;
  /** Set to false to stop the box from shrinking inside a Row or Column. */
  shrink?: boolean;
  /** Clip overflowing content; 'auto' scrolls. */
  overflow?: 'visible' | 'hidden' | 'auto';
  /**
   * Keeps the box in view while its scroll container scrolls (position: sticky).
   * true sticks to the top edge; a space step sets the offset from it.
   */
  sticky?: boolean | Space;
  /** Escape hatch for app styles. Not used by themes. */
  className?: string;
  /** HTML id of the element. */
  id?: string;
  /** ARIA role of the element. */
  role?: string;
  /** Accessible name. */
  'aria-label'?: string;
  /** Id of the element that names this one. */
  'aria-labelledby'?: string;
  /** Id of the element that describes this one. */
  'aria-describedby'?: string;
  /** Announces changes inside this box to screen readers ('polite' for results, 'assertive' for urgent errors). */
  'aria-live'?: 'off' | 'polite' | 'assertive';
  /** With aria-live: read the whole box, not only the part that changed. */
  'aria-atomic'?: boolean;
  /** Marks the box as loading or updating. */
  'aria-busy'?: boolean;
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
  if (p.sticky) {
    s.position = 'sticky';
    s.top = p.sticky === true ? 0 : space(p.sticky);
    s.alignSelf = 'start';
    s.zIndex = 1;
  }
  return s;
}

const boxKeys = new Set([
  'children', 'as', 'padding', 'paddingX', 'paddingY', 'paddingTop', 'paddingBottom', 'paddingStart', 'paddingEnd',
  'radius', 'border', 'width', 'height', 'grow', 'shrink', 'overflow', 'sticky', 'className', 'collapseBelow',
  'gap', 'rowGap', 'columnGap', 'align', 'justify', 'wrap', 'reverse', 'columns', 'minColumnWidth', 'stretch', 'size',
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
  /** Space between children. When omitted, the gap follows the context rules (page, surface, toolbar, form, actions). See the layout guide. */
  gap?: Space;
  /** Cross-axis alignment. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** Main-axis distribution. */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  /** Lets children wrap onto the next line when they do not fit. Row action rows wrap by default. */
  wrap?: boolean;
  /** Reverses the order of children. */
  reverse?: boolean;
}

const alignMap = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' } as const;
const justifyMap = {
  start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around', evenly: 'space-evenly',
} as const;

function stack(p: StackProps, dir: 'row' | 'column', gap: string): CSSProperties {
  return {
    display: 'flex',
    flexDirection: p.reverse ? (`${dir}-reverse` as const) : dir,
    gap,
    alignItems: p.align ? alignMap[p.align] : dir === 'row' ? 'center' : 'stretch',
    justifyContent: p.justify ? justifyMap[p.justify] : undefined,
    flexWrap: p.wrap ? 'wrap' : undefined,
  };
}

/* ------------------------------------------------ child detection (rules 6, 7, 9) */

/** Flatten children one level through fragments, dropping null/false. */
function kids(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  Children.forEach(children, (c) => {
    if (isValidElement(c) && c.type === Fragment) out.push(...kids((c.props as { children?: ReactNode }).children));
    else if (c !== null && c !== undefined && c !== false && c !== '') out.push(c);
  });
  return out;
}
const nameOf = (c: ReactNode) => (isValidElement(c) ? componentName(c.type) : undefined);

const fieldNames = new Set<ComponentName>([
  'TextField', 'SearchField', 'NumberField', 'OtpField', 'TagField', 'Select', 'ComboBox', 'DatePicker',
  'DateRangePicker', 'TimeField', 'CheckboxGroup', 'RadioGroup', 'Slider', 'Checkbox', 'Switch',
]);
const actionNames = new Set<ComponentName>(['Button', 'IconButton', 'ToggleButton', 'Menu', 'Dialog', 'Popover', 'Tooltip', 'Link']);
const pressNames = new Set<ComponentName>(['Button', 'IconButton', 'ToggleButton']);

function isSpacer(c: ReactNode) {
  return isValidElement(c) && c.type === Spacer;
}

/** Rule 9: a Row whose children are all actions (and Spacers), with at least one button. */
function looksLikeActions(list: ReactNode[]) {
  let hasButton = false;
  for (const c of list) {
    if (isSpacer(c)) continue;
    const n = nameOf(c);
    if (!n || !actionNames.has(n)) return false;
    if (pressNames.has(n) || n === 'Dialog' || n === 'Menu' || n === 'Popover') hasButton = true;
  }
  return hasButton;
}

/** Rule 6: two or more field children. */
function looksLikeForm(list: ReactNode[]) {
  let n = 0;
  for (const c of list) {
    const name = nameOf(c);
    if (name && fieldNames.has(name)) n++;
  }
  return n >= 2;
}

/**
 * Rule 7: wrap [eyebrow Text?, Heading, Text...] runs in a tight group so a
 * heading reads with its supporting text instead of floating at block spacing.
 */
function groupHeadings(list: ReactNode[]): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (nameOf(c) !== 'Heading') {
      out.push(c);
      continue;
    }
    const group: ReactNode[] = [];
    // Pull in an eyebrow (label or caption Text) right before the heading.
    const prev = out[out.length - 1];
    if (nameOf(prev) === 'Text' && isValidElement(prev) && ['label', 'caption'].includes((prev.props as { variant?: string }).variant ?? '')) {
      group.push(out.pop());
    }
    group.push(c);
    while (i + 1 < list.length && nameOf(list[i + 1]) === 'Text') group.push(list[++i]);
    if (group.length === 1) {
      out.push(c);
      continue;
    }
    out.push(
      createElement(
        'div',
        {
          key: `ss-hg-${i}`,
          'data-ss-role': 'heading-group',
          style: { display: 'flex', flexDirection: 'column', gap: space('2xs'), minWidth: 0 },
        },
        ...group.map((g, j) => (isValidElement(g) ? cloneElement(g, { key: g.key ?? `ss-hg-${i}-${j}` }) : g)),
      ),
    );
  }
  return out;
}

/**
 * A heading with its eyebrow and supporting text, spaced tightly as one unit.
 * Column does this by itself when it can see a Heading followed by Text. It cannot
 * see them when they come from a server component (Next.js server pages pass
 * children across the client boundary, so their component type is hidden), so use
 * HeadingGroup there.
 */
export function HeadingGroup({ children }: { children: ReactNode }) {
  return createElement(
    'div',
    { 'data-ss-role': 'heading-group', style: { display: 'flex', flexDirection: 'column', gap: space('2xs'), minWidth: 0 } },
    children,
  );
}

export interface RowProps extends StackProps {
  /**
   * 'actions': a button row (rule 9). Detected automatically when every child
   * is a Button, IconButton, ToggleButton, Menu, Dialog, Popover, Tooltip, Link
   * or Spacer; set it when your buttons are wrapped in your own components.
   * 'none' turns detection off.
   */
  role?: 'actions' | 'none' | (string & {});
}

export interface ColumnProps extends StackProps {
  /**
   * 'form': field spacing (rule 6). Detected automatically when two or more
   * children are fields; set it when fields are wrapped in your own components.
   * 'none' turns detection (and heading grouping) off.
   */
  role?: 'form' | 'none' | (string & {});
}

/** Children in a horizontal line. Aligns centers by default. */
export const Row = forwardRef<HTMLElement, RowProps>(function Row({ role, ...p }, ref) {
  const ctx = useLayout();
  const list = kids(p.children);
  const actions = role === 'actions' || (role === undefined && looksLikeActions(list));
  const gap = p.gap ? space(p.gap) : actions ? space('xs') : space(rowGap(ctx));
  const extra: Record<string, unknown> = {};
  if (actions) {
    extra['data-ss-role'] = 'actions';
    extra['data-ss-in'] = ctx.region;
  }
  const style = stack({ ...p, wrap: p.wrap ?? actions }, 'row', gap);
  const value = useMemo<LayoutContextValue>(() => ({ ...ctx, parent: 'row' }), [ctx]);
  const row = (
    <LayoutProvider value={value}>
      {render({ ...p, ...extra, role: role && !['actions', 'none'].includes(role) ? role : undefined } as BoxProps, style, ref, 'row')}
    </LayoutProvider>
  );
  // Rule 9: an action row directly in a Column gets a frame that measures its
  // width, so it can stack its buttons when narrow (CSS can't query an
  // element's own size). Only in a Column, which stretches the frame.
  if (actions && ctx.parent === 'column') {
    return (
      <div data-ss-role="actions-frame" data-ss-in={ctx.region} style={{ containerType: 'inline-size', alignSelf: 'stretch', minWidth: 0 }}>
        {row}
      </div>
    );
  }
  return row;
});

/** Children stacked vertically. Stretches children by default. */
export const Column = forwardRef<HTMLElement, ColumnProps>(function Column({ role, ...p }, ref) {
  const ctx = useLayout();
  const list = kids(p.children);
  const off = role === 'none';
  const form = role === 'form' || (!off && role === undefined && looksLikeForm(list));
  const gap = p.gap ? space(p.gap) : form ? `var(--ss-form-gap, ${space('md')})` : space(columnGap(ctx));
  const tight = p.gap === 'none' || p.gap === '3xs' || p.gap === '2xs';
  const children = off || tight ? p.children : groupHeadings(list);
  const value = useMemo<LayoutContextValue>(() => ({ ...ctx, stack: ctx.stack + 1, parent: 'column' }), [ctx]);
  const extra: Record<string, unknown> = form ? { 'data-ss-role': 'form' } : {};
  return (
    <LayoutProvider value={value}>
      {render({ ...p, ...extra, children, role: role && !['form', 'none'].includes(role) ? role : undefined } as BoxProps, stack(p, 'column', gap), ref, 'column')}
    </LayoutProvider>
  );
});

export interface GridProps extends BoxProps {
  /**
   * Fixed columns. A number gives that many equal columns. An array gives fr ratios
   * ([2, 3]) or mixes in CSS sizes ([1, '300px']). A string is a CSS template
   * ('minmax(0, 1fr) 300px'). Overrides minColumnWidth.
   */
  columns?: number | (number | string)[] | string;
  /** Stack into one column on viewports narrower than this: sm 640, md 900, lg 1100 px. */
  collapseBelow?: 'sm' | 'md' | 'lg';
  /** Or: as many columns as fit, each at least this wide (ignored when columns is set). */
  minColumnWidth?: ColumnWidth;
  /**
   * With minColumnWidth: when there are fewer items than columns fit,
   * true stretches the items to fill the row (CSS auto-fit, good for a fixed
   * set like dashboard stats); false keeps every tile the same width and leaves
   * the rest empty (auto-fill, good for galleries). Default false.
   */
  stretch?: boolean;
  /** Space between rows and columns. Default 'md'. */
  gap?: Space;
  /** Space between rows. Falls back to `gap`. */
  rowGap?: Space;
  /** Space between columns. Falls back to `gap`. */
  columnGap?: Space;
  /** Vertical alignment of items inside their cells. */
  align?: 'start' | 'center' | 'end' | 'stretch';
}

/** Grid `columns` as a CSS template: a count, fr ratios, or a template string. */
function columnsTemplate(c: NonNullable<GridProps['columns']>) {
  if (typeof c === 'number') return `repeat(${c}, minmax(0, 1fr))`;
  if (Array.isArray(c)) return c.map((x) => (typeof x === 'number' ? `minmax(0, ${x}fr)` : x)).join(' ');
  return c;
}

export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(p, ref) {
  const min = p.minColumnWidth ?? 'md';
  const el = render(
    p,
    {
      display: 'grid',
      gridTemplateColumns: p.columns
        ? columnsTemplate(p.columns)
        : `repeat(${p.stretch ? 'auto-fit' : 'auto-fill'}, minmax(min(100%, var(--ss-column-${min}, ${columnFallback[min]})), 1fr))`,
      // Longhands only: mixing the `gap` shorthand with longhands that React later
      // sets to '' can wipe the gap on re-render (seen as `gap: normal`).
      rowGap: space(p.rowGap ?? p.gap ?? 'md'),
      columnGap: space(p.columnGap ?? p.gap ?? 'md'),
      alignItems: p.align ? alignMap[p.align] : undefined,
    },
    ref,
    'grid',
  );
  // collapseBelow: one column under a viewport width (layout.css reads the attribute).
  return p.collapseBelow ? cloneElement(el, { 'data-ss-collapse': p.collapseBelow } as Record<string, unknown>) : el;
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
