'use client';
import type { ComponentType } from 'react';
import type { ComponentName, ComponentPropsMap, TableProps, Key, HeadingProps } from './contract';
import { useTheme } from './theme';
import { CompactRegion, SurfaceRegion, surfacePadding, useLayout } from './layout-context';

/** Components whose content is a new surface region (docs/LAYOUT-CONTEXT.md). */
const surfaceRegions = new Set<ComponentName>(['Surface', 'Card', 'Dialog', 'Sheet', 'Popover']);
/** Components whose content is compact (rule 14). */
const compactRegions = new Set<ComponentName>(['Toolbar', 'Table']);
/** Components that take size 'sm' in a compact region when no size is given. */
const compactSized = new Set<ComponentName>(['Button', 'IconButton']);
/** Rule 13: Heading size inside a surface, one step down from the page default. */
const surfaceHeadingSize: Record<number, NonNullable<HeadingProps['size']>> = { 1: 'lg', 2: 'md', 3: 'sm', 4: 'xs', 5: 'xs', 6: 'xs' };

/** Marker read by Row/Column to detect children without importing this module. */
export const SS_NAME = Symbol.for('shiftshape.name');
export function componentName(type: unknown): ComponentName | undefined {
  return typeof type === 'function' ? ((type as unknown as Record<symbol, ComponentName>)[SS_NAME] ?? undefined) : undefined;
}

/** Visible stand-in for a component the active theme has not built yet. */
function Missing({ name }: { name: string }) {
  const theme = useTheme();
  return (
    <span
      data-ss-missing={name}
      style={{
        display: 'inline-block', padding: '4px 8px', font: '12px ui-monospace, monospace',
        border: '1px dashed currentColor', opacity: 0.6, borderRadius: 4,
      }}
    >
      {theme.name}: {name} not built yet
    </span>
  );
}

/**
 * Contract defaults: what a component IS (variant, size, shape...) is the same in
 * every theme, so switching themes never changes behavior. Where something
 * appears by platform convention (Sheet and ToastRegion placement) stays the
 * theme's choice and is not listed. scripts/gen-docs.mjs fails if this table and
 * the "Default X." comments in contract.ts disagree.
 */
export const contractDefaults: { [K in ComponentName]?: Partial<ComponentPropsMap[K]> } = {
  Button: { variant: 'primary', tone: 'accent', size: 'md', type: 'button' },
  IconButton: { variant: 'ghost', size: 'md' },
  CheckboxGroup: { orientation: 'vertical' },
  RadioGroup: { orientation: 'vertical' },
  Slider: { minValue: 0, maxValue: 100, step: 1, orientation: 'horizontal' },
  TextField: { type: 'text', rows: 3 },
  OtpField: { length: 6 },
  Dialog: { size: 'md' },
  Popover: { placement: 'bottom' },
  Tooltip: { placement: 'top' },
  Menu: { placement: 'bottom start' },
  Alert: { tone: 'neutral' },
  CommandPalette: { bindShortcut: true, placeholder: 'Search or type a command…' },
  Pagination: { siblingCount: 1 },
  Toolbar: { orientation: 'horizontal' },
  NavBar: { size: 'small' },
  Steps: { orientation: 'horizontal', 'aria-label': 'Progress' },
  Table: { selectionMode: 'none', density: 'regular' },
  List: { selectionMode: 'none' },
  Tree: { selectionMode: 'none' },
  Card: { variant: 'elevated' },
  EmptyState: { size: 'md' },
  Avatar: { shape: 'circle' },
  AvatarGroup: { size: 'md', shape: 'circle' },
  TagGroup: { selectionMode: 'none' },
  ProgressCircle: { size: 'md' },
  Meter: { minValue: 0, maxValue: 100 },
  Skeleton: { shape: 'text', lines: 3 },
  Surface: { as: 'div' },
  Text: { size: 'md', tone: 'default', as: 'span' },
  Heading: { level: 2, tone: 'default' },
  Masthead: { menuButton: 'auto', 'aria-label': 'Main' },
  Footer: { variant: 'compact' },
};

/** Merge contract defaults under the given props (undefined props count as unset). */
function withContractDefaults<K extends ComponentName>(name: K, props: ComponentPropsMap[K]): ComponentPropsMap[K] {
  const d = contractDefaults[name] as Record<string, unknown> | undefined;
  if (!d) return props;
  const out: Record<string, unknown> = { ...d };
  for (const [k, v] of Object.entries(props as Record<string, unknown>)) if (v !== undefined) out[k] = v;
  return out as unknown as ComponentPropsMap[K];
}

/** Context defaults (rules 11, 13, 14). Explicit props always win. */
function withContextDefaults<K extends ComponentName>(name: K, props: ComponentPropsMap[K], ctx: ReturnType<typeof useLayout>) {
  const p = props as Record<string, unknown>;
  if (compactSized.has(name) && ctx.density === 'compact' && p.size === undefined) return { ...p, size: 'sm' } as ComponentPropsMap[K];
  if (name === 'Heading' && ctx.region === 'surface' && p.size === undefined) {
    return { ...p, size: surfaceHeadingSize[(p.level as number | undefined) ?? 2] } as ComponentPropsMap[K];
  }
  if (name === 'Surface' && !isBaseSurface(p) && p.padding === undefined) return { ...p, padding: surfacePadding(ctx) } as ComponentPropsMap[K];
  return props;
}

/** A 'base' Surface (the default) is only a background, like a pane: no surface rules. */
function isBaseSurface(p: Record<string, unknown>) {
  return p.variant === undefined || p.variant === 'base';
}

function create<K extends ComponentName>(name: K): ComponentType<ComponentPropsMap[K]> {
  function Themed(props: ComponentPropsMap[K]) {
    const Impl = useTheme().components[name] as ComponentType<ComponentPropsMap[K]> | undefined;
    const ctx = useLayout();
    if (!Impl) return <Missing name={name} />;
    // Context defaults first (they only fill unset props), then contract defaults.
    const el = <Impl {...(withContractDefaults(name, withContextDefaults(name, props, ctx)) as ComponentPropsMap[K] & object)} />;
    if (surfaceRegions.has(name) && !(name === 'Surface' && isBaseSurface(props as Record<string, unknown>))) {
      return <SurfaceRegion>{el}</SurfaceRegion>;
    }
    if (compactRegions.has(name)) return <CompactRegion region={name === 'Toolbar' ? 'toolbar' : undefined}>{el}</CompactRegion>;
    return el;
  }
  Themed.displayName = `Shiftshape(${name})`;
  (Themed as unknown as Record<symbol, ComponentName>)[SS_NAME] = name;
  return Themed;
}

export const Button = create('Button');
export const IconButton = create('IconButton');
export const ToggleButton = create('ToggleButton');
export const Fab = create('Fab');
export const Switch = create('Switch');
export const Checkbox = create('Checkbox');
export const CheckboxGroup = create('CheckboxGroup');
export const RadioGroup = create('RadioGroup');
export const Slider = create('Slider');
export const TextField = create('TextField');
export const SearchField = create('SearchField');
export const NumberField = create('NumberField');
export const OtpField = create('OtpField');

export const Select = create('Select');
export const ComboBox = create('ComboBox');
export const TagField = create('TagField');
export const DatePicker = create('DatePicker');
export const DateRangePicker = create('DateRangePicker');
export const Calendar = create('Calendar');
export const TimeField = create('TimeField');
export const ColorPicker = create('ColorPicker');
export const SegmentedControl = create('SegmentedControl');

export const Dialog = create('Dialog');
export const Sheet = create('Sheet');
export const Popover = create('Popover');
export const Tooltip = create('Tooltip');
export const Menu = create('Menu');
export const ContextMenu = create('ContextMenu');
export const ToastRegion = create('ToastRegion');
export const Alert = create('Alert');
export const CommandPalette = create('CommandPalette');

export const Tabs = create('Tabs');
export const TabBar = create('TabBar');
export const Sidebar = create('Sidebar');
export const Breadcrumbs = create('Breadcrumbs');
export const Pagination = create('Pagination');
export const Toolbar = create('Toolbar');
export const NavBar = create('NavBar');
export const Steps = create('Steps');
export const Link = create('Link');

const TableBase = create('Table');
/** Generic so row types flow into column accessors. */
export function Table<T extends { id: Key }>(props: TableProps<T>) {
  return <TableBase {...(props as unknown as TableProps)} />;
}
export const List = create('List');
export const Tree = create('Tree');
export const Card = create('Card');
export const Accordion = create('Accordion');
export const Avatar = create('Avatar');
export const AvatarGroup = create('AvatarGroup');
export const Badge = create('Badge');
export const TagGroup = create('TagGroup');
export const Separator = create('Separator');

export const ProgressBar = create('ProgressBar');
export const ProgressCircle = create('ProgressCircle');
export const Meter = create('Meter');
export const Skeleton = create('Skeleton');
export const EmptyState = create('EmptyState');

export const Masthead = create('Masthead');
export const Footer = create('Footer');

export const Surface = create('Surface');
export const Text = create('Text');
export const Heading = create('Heading');
