'use client';
import { useId, useMemo, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { Selection, SortDescriptor } from 'react-aria-components';
import type {
  ComponentName, ComponentPropsMap, TableProps, Key, HeadingProps, SelectProps, SheetProps, TagGroupProps, TableColumn, BadgeProps, MeterProps,
} from './contract';
import { SheetPanel } from './sheet-panel';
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
  Sheet: { isModal: true, pushContent: false },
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
  Badge: { variant: 'solid' },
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

/**
 * Text/Heading numeric and whiteSpace: core wraps the children in a span with the
 * style, so every theme gets them without changing its own markup.
 */
function withTextOptions<K extends ComponentName>(name: K, props: ComponentPropsMap[K]): ComponentPropsMap[K] {
  if (name !== 'Text' && name !== 'Heading') return props;
  const { numeric, whiteSpace, children, ...rest } = props as unknown as { numeric?: 'tabular'; whiteSpace?: string; children: ReactNode };
  if (!numeric && !whiteSpace) return props;
  const style = { fontVariantNumeric: numeric === 'tabular' ? 'tabular-nums' : undefined, whiteSpace } as const;
  return { ...rest, children: <span style={style as CSSProperties}>{children}</span> } as unknown as ComponentPropsMap[K];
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

/** Tag a wrapper with its contract name so Row/Column rules still recognize it. */
function mark(c: unknown, name: ComponentName) {
  (c as Record<symbol, ComponentName>)[SS_NAME] = name;
  (c as { displayName?: string }).displayName = `Shiftshape(${name})`;
}

function create<K extends ComponentName>(name: K): ComponentType<ComponentPropsMap[K]> {
  function Themed(props: ComponentPropsMap[K]) {
    const Impl = useTheme().components[name] as ComponentType<ComponentPropsMap[K]> | undefined;
    const ctx = useLayout();
    if (!Impl) return <Missing name={name} />;
    // Context defaults first (they only fill unset props), then contract defaults.
    const el = <Impl {...(withContractDefaults(name, withContextDefaults(name, withTextOptions(name, props), ctx)) as ComponentPropsMap[K] & object)} />;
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

const SelectBase = create('Select');
const CLEAR = '__ss_clear__';
/** isClearable: a first option that sets the value back to null. */
export function Select(props: SelectProps) {
  const { isClearable, ...rest } = props;
  if (!isClearable) return <SelectBase {...rest} />;
  return (
    <SelectBase
      {...rest}
      items={[{ id: CLEAR, label: rest.placeholder ?? 'None' }, ...rest.items]}
      selectedKey={rest.selectedKey === undefined ? undefined : (rest.selectedKey ?? null)}
      onSelectionChange={(k) => rest.onSelectionChange?.(k === CLEAR ? null : k)}
    />
  );
}
mark(Select, 'Select');
export const ComboBox = create('ComboBox');
export const TagField = create('TagField');
export const DatePicker = create('DatePicker');
export const DateRangePicker = create('DateRangePicker');
export const Calendar = create('Calendar');
export const TimeField = create('TimeField');
export const ColorPicker = create('ColorPicker');
export const SegmentedControl = create('SegmentedControl');

export const Dialog = create('Dialog');
const SheetBase = create('Sheet');
/** isModal={false} renders core's non-modal side panel (sheet-panel.tsx); bottom sheets stay modal. */
export function Sheet(props: SheetProps) {
  const { isModal, ...rest } = props;
  if (isModal === false && rest.placement !== 'bottom') return <SheetPanel {...rest} />;
  return <SheetBase {...rest} />;
}
mark(Sheet, 'Sheet');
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
  if (props.footerRow) return <TableWithFooter {...(props as unknown as TableProps)} />;
  return <TableBase {...(props as unknown as TableProps)} />;
}
mark(Table, 'Table');

const FOOT = '__ss_footer__';
type AnyRow = { id: Key } & Record<string, unknown>;
const sortValue = (v: ReactNode) => (typeof v === 'number' ? v : typeof v === 'string' ? v.toLowerCase() : '');

/**
 * footerRow: core appends a totals row and does the sorting itself, so the totals row
 * stays last whatever the theme does. It is marked data-ss-row-tone="total" (layout.css)
 * and filtered out of selection and row actions.
 */
function TableWithFooter(props: TableProps) {
  const { footerRow, rows, columns, sortDescriptor, onSortChange, onSelectionChange, onRowAction, rowTone, rowHref, ...rest } = props;
  const [innerSort, setInnerSort] = useState<SortDescriptor | undefined>();
  const sorted = useMemo(() => {
    if (sortDescriptor || !innerSort) return rows;
    const col = columns.find((c) => c.id === innerSort.column);
    if (!col) return rows;
    const dir = innerSort.direction === 'descending' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const x = sortValue(col.accessor(a));
      const y = sortValue(col.accessor(b));
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [rows, columns, sortDescriptor, innerSort]);
  const cols = useMemo<TableColumn<AnyRow>[]>(
    () => columns.map((c) => ({ ...c, accessor: (r: AnyRow) => (r.id === FOOT ? (footerRow?.[c.id] ?? '') : c.accessor(r)) })),
    [columns, footerRow],
  );
  const strip = (keys: Selection): Selection => (keys === 'all' ? keys : new Set([...keys].filter((k) => k !== FOOT)));
  return (
    <TableBase
      {...rest}
      columns={cols}
      rows={[...sorted, { id: FOOT } as AnyRow]}
      sortDescriptor={sortDescriptor ?? innerSort}
      onSortChange={(d) => {
        setInnerSort(d);
        onSortChange?.(d);
      }}
      onSelectionChange={onSelectionChange ? (k) => onSelectionChange(strip(k)) : undefined}
      selectedKeys={rest.selectedKeys === undefined || rest.selectedKeys === 'all' ? rest.selectedKeys : strip(rest.selectedKeys)}
      onRowAction={onRowAction ? (k) => k !== FOOT && onRowAction(k) : undefined}
      rowTone={(r) => (r.id === FOOT ? ('total' as never) : rowTone?.(r))}
      rowHref={(r) => (r.id === FOOT ? undefined : rowHref?.(r))}
    />
  );
}
export const List = create('List');
export const Tree = create('Tree');
export const Card = create('Card');
export const Accordion = create('Accordion');
export const Avatar = create('Avatar');
export const AvatarGroup = create('AvatarGroup');
const BadgeBase = create('Badge');
/** variant='subtle': themes restyle their badge inside [data-ss-badge='subtle'] (display: contents, no box). */
export function Badge(props: BadgeProps) {
  const { variant, ...rest } = props;
  if (variant !== 'subtle') return <BadgeBase {...rest} />;
  return (
    <span data-ss-badge="subtle" style={{ display: 'contents' }}>
      <BadgeBase {...rest} />
    </span>
  );
}
mark(Badge, 'Badge');
const TagGroupBase = create('TagGroup');
/** disallowEmptySelection: ignore the change that would leave nothing selected. */
export function TagGroup(props: TagGroupProps) {
  const { disallowEmptySelection, ...rest } = props;
  const [inner, setInner] = useState<Selection>(() => new Set(rest.defaultSelectedKeys ?? []));
  if (!disallowEmptySelection) return <TagGroupBase {...rest} />;
  const selected = rest.selectedKeys ?? inner;
  return (
    <TagGroupBase
      {...rest}
      defaultSelectedKeys={undefined}
      selectedKeys={selected}
      onSelectionChange={(keys) => {
        if (keys !== 'all' && keys.size === 0) return;
        if (rest.selectedKeys === undefined) setInner(keys);
        rest.onSelectionChange?.(keys);
      }}
    />
  );
}
mark(TagGroup, 'TagGroup');
export const Separator = create('Separator');

export const ProgressBar = create('ProgressBar');
export const ProgressCircle = create('ProgressCircle');
const MeterBase = create('Meter');
/** description: help text under the theme's meter, tied to it as a described group. */
export function Meter(props: MeterProps) {
  const { description, ...rest } = props;
  const id = useId();
  if (!description) return <MeterBase {...rest} />;
  return (
    <div role="group" aria-describedby={id} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ss-space-2xs, 4px)', minWidth: 0 }}>
      <MeterBase {...rest} />
      <Text size="sm" tone="muted">
        <span id={id}>{description}</span>
      </Text>
    </div>
  );
}
mark(Meter, 'Meter');
export const Skeleton = create('Skeleton');
export const EmptyState = create('EmptyState');

export const Masthead = create('Masthead');
export const Footer = create('Footer');

export const Surface = create('Surface');
export const Text = create('Text');
export const Heading = create('Heading');
