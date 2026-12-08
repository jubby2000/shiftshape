/**
 * The component contract.
 *
 * Every theme implements every component below with these exact props.
 * Apps import the public components from @shapeshift/core and never see a
 * theme's internals, so switching themes never needs app code changes.
 *
 * Rules for theme authors:
 * - Behavior and accessibility come from react-aria-components (RAC). Use the
 *   RAC part that matches the component; never hand-roll focus or keyboard.
 * - A theme may render any DOM structure it likes. Structure is part of the look.
 * - Props here are the whole public API. Do not add theme-only props.
 * - `className` / `style` are deliberately absent: apps lay components out with
 *   wrappers, themes own the inside.
 */
import type { ReactNode, Key as ReactKey } from 'react';
import type { CalendarDate, DateValue, Time } from '@internationalized/date';
import type { Selection, SortDescriptor } from 'react-aria-components';
import type { Space, Radius } from './layout';

export type Key = string | number;
export type { Selection, SortDescriptor, DateValue, CalendarDate, Time };

/* ------------------------------------------------------------------ shared */

/** Semantic intent. Themes map these to their own color roles. */
export type Tone = 'neutral' | 'accent' | 'positive' | 'warning' | 'critical';
export type Size = 'sm' | 'md' | 'lg';

interface FieldBase {
  label?: string;
  description?: string;
  /** Shown and announced when isInvalid is true. */
  errorMessage?: string;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  isReadOnly?: boolean;
  name?: string;
  /** For fields placed without a visible label (toolbars, tables). */
  'aria-label'?: string;
}

/** A generic item for collection components (Select, Menu, ListBox...). */
export interface Item {
  id: Key;
  label: string;
  description?: string;
  icon?: ReactNode;
  /** Keyboard shortcut text, e.g. "⌘K". Menus only. */
  shortcut?: string;
  isDisabled?: boolean;
  /** Critical styling for destructive menu items. */
  isDestructive?: boolean;
  /** Nested items: a submenu in Menu, a group heading in Select/ComboBox. */
  children?: Item[];
  /** Section separator before this item. */
  separatorBefore?: boolean;
}

/* ------------------------------------------------------------------ inputs */

export interface ButtonProps {
  children: ReactNode;
  /**
   * Emphasis ladder. Themes map to their native kinds:
   * Material: filled / tonal / outlined / text / elevated.
   * Apple: filled / tinted / bordered / plain / gray.
   */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'elevated';
  tone?: 'accent' | 'critical';
  size?: Size;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  isDisabled?: boolean;
  /** Shows a progress indicator and blocks presses, keeping width stable. */
  isPending?: boolean;
  isFullWidth?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onPress?: () => void;
  'aria-label'?: string;
}

export interface IconButtonProps {
  icon: ReactNode;
  /** Required: icon buttons have no visible text. */
  'aria-label': string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: Size;
  isDisabled?: boolean;
  /** Toggle icon buttons (bold, favorite). */
  isSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  onPress?: () => void;
}

export interface ToggleButtonProps {
  children: ReactNode;
  icon?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
}

/** Floating action button (Material FAB / Apple prominent round button). */
export interface FabProps {
  icon: ReactNode;
  /** When set, the FAB is "extended" and shows this text. */
  label?: string;
  'aria-label'?: string;
  size?: Size;
  onPress?: () => void;
}

export interface SwitchProps {
  children?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
  name?: string;
}

export interface CheckboxProps {
  children?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  isIndeterminate?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  onChange?: (isSelected: boolean) => void;
  value?: string;
}

export interface CheckboxGroupProps extends FieldBase {
  options: { value: string; label: string; description?: string; isDisabled?: boolean }[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  orientation?: 'vertical' | 'horizontal';
}

export interface RadioGroupProps extends FieldBase {
  options: { value: string; label: string; description?: string; isDisabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
}

export interface SliderProps {
  label?: string;
  /** A number for one thumb, a [start, end] pair for a range slider. */
  value?: number | number[];
  defaultValue?: number | number[];
  onChange?: (value: number | number[]) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  /** Show tick marks at each step. */
  showTicks?: boolean;
  /** Show the value next to the label. */
  showValue?: boolean;
  formatOptions?: Intl.NumberFormatOptions;
  isDisabled?: boolean;
  /** Icons at each end (volume low / high, brightness...). */
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  'aria-label'?: string;
}

export interface TextFieldProps extends FieldBase {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'url' | 'tel';
  /** Renders a growing textarea. */
  isMultiline?: boolean;
  rows?: number;
  iconStart?: ReactNode;
  /** Text adornments, e.g. "$" or "kg". */
  prefix?: string;
  suffix?: string;
  maxLength?: number;
  /** Shows "12 / 80" when maxLength is set. */
  showCount?: boolean;
  autoFocus?: boolean;
}

export interface SearchFieldProps extends Omit<FieldBase, 'isInvalid' | 'errorMessage'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
}

export interface NumberFieldProps extends FieldBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  formatOptions?: Intl.NumberFormatOptions;
}

/** One-time code input: N single-character boxes acting as one field. */
export interface OtpFieldProps extends FieldBase {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  /** 'numeric' restricts to digits. */
  inputMode?: 'numeric' | 'text';
}

/* ----------------------------------------------------------------- pickers */

/** RAC Select has no read-only mode, so the prop is not offered. */
export interface SelectProps extends Omit<FieldBase, 'isReadOnly'> {
  items: Item[];
  selectedKey?: Key | null;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key | null) => void;
  placeholder?: string;
}

export interface ComboBoxProps extends FieldBase {
  items: Item[];
  selectedKey?: Key | null;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key | null) => void;
  inputValue?: string;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  /** Allow a value not in the list. */
  allowsCustomValue?: boolean;
}

/** Multi-value input that turns entries into removable chips. */
export interface TagFieldProps extends FieldBase {
  /** Suggestions shown in a popover while typing. */
  suggestions?: Item[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
}

export interface DatePickerProps extends FieldBase {
  value?: DateValue | null;
  defaultValue?: DateValue;
  onChange?: (value: DateValue | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  /** Include a time segment. */
  granularity?: 'day' | 'hour' | 'minute';
}

export interface DateRangePickerProps extends FieldBase {
  value?: { start: DateValue; end: DateValue } | null;
  defaultValue?: { start: DateValue; end: DateValue };
  onChange?: (value: { start: DateValue; end: DateValue } | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
}

export interface CalendarProps {
  value?: DateValue | null;
  defaultValue?: DateValue;
  onChange?: (value: DateValue) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  /** Dates that cannot be picked. */
  isDateUnavailable?: (date: DateValue) => boolean;
  /** Pick a range instead of one day. Uses the range props below; value/onChange are ignored. */
  isRange?: boolean;
  rangeValue?: DateRange | null;
  defaultRangeValue?: DateRange;
  onRangeChange?: (value: DateRange) => void;
  'aria-label'?: string;
}

export interface DateRange {
  start: DateValue;
  end: DateValue;
}

export interface TimeFieldProps extends FieldBase {
  value?: Time | null;
  defaultValue?: Time;
  onChange?: (value: Time | null) => void;
  hourCycle?: 12 | 24;
}

export interface ColorPickerProps {
  label?: string;
  /** Any CSS color string, e.g. "#3b82f6". */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Preset swatches shown under the picker. */
  swatches?: string[];
}

/** Material segmented button / Apple segmented control. Single select. */
export interface SegmentedControlProps {
  'aria-label': string;
  items: { id: Key; label?: string; icon?: ReactNode; isDisabled?: boolean }[];
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  isFullWidth?: boolean;
}

/* ---------------------------------------------------------------- overlays */

export interface DialogProps {
  /** The element that opens the dialog, usually a <Button>. */
  trigger: ReactNode;
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Hero icon shown above the title (Material) or beside it. */
  icon?: ReactNode;
  children?: ReactNode;
  /** Footer actions. `close` dismisses the dialog. */
  primaryAction?: { label: string; onPress?: (close: () => void) => void; tone?: 'accent' | 'critical' };
  secondaryAction?: { label: string; onPress?: (close: () => void) => void };
  /** 'alert' blocks outside click and Escape until an action is chosen. */
  role?: 'dialog' | 'alertdialog';
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

/** Edge-attached panel: iOS sheet / Material bottom sheet or side sheet. */
export interface SheetProps {
  trigger: ReactNode;
  title?: string;
  children: ReactNode;
  placement?: 'bottom' | 'end' | 'start';
  /** Bottom sheets: heights the sheet snaps to, as fractions of the viewport. */
  detents?: number[];
  /** Show the drag handle (bottom placement). */
  showHandle?: boolean;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  title?: string;
  placement?: 'top' | 'bottom' | 'start' | 'end';
  showArrow?: boolean;
}

export interface TooltipProps {
  /** The element that shows the tooltip on hover/focus. Must be focusable. */
  children: ReactNode;
  content: ReactNode;
  /** Material "rich tooltip": title + body + optional action. */
  title?: string;
  action?: { label: string; onPress: () => void };
  placement?: 'top' | 'bottom' | 'start' | 'end';
}

export interface MenuProps {
  trigger: ReactNode;
  items: Item[];
  onAction?: (key: Key) => void;
  /** Checkable menu: shows check marks on selected items. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Selection) => void;
  placement?: 'bottom start' | 'bottom end' | 'top start' | 'top end';
}

/** Right-click / long-press menu on a region. */
export interface ContextMenuProps {
  children: ReactNode;
  items: Item[];
  onAction?: (key: Key) => void;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: Tone;
  action?: { label: string; onPress: () => void };
  /** Milliseconds. Default 5000. 0 keeps it until dismissed. */
  timeout?: number;
}

/** Renders the toast stack. Place once near the app root. */
export interface ToastRegionProps {
  placement?: 'top' | 'bottom' | 'top end' | 'bottom end';
}

/** Inline, in-flow message (not floating). */
export interface AlertProps {
  tone?: Tone;
  title: string;
  children?: ReactNode;
  action?: { label: string; onPress: () => void };
  onDismiss?: () => void;
}

/** ⌘K launcher: a searchable list of commands in a modal. */
export interface CommandPaletteProps {
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Open on ⌘K / Ctrl+K. Default true. */
  bindShortcut?: boolean;
  placeholder?: string;
  /** Top-level items with children render as titled sections. */
  items: Item[];
  onAction?: (key: Key) => void;
}

/* -------------------------------------------------------------- navigation */

export interface TabsProps {
  tabs: { id: Key; label: string; icon?: ReactNode; badge?: number | boolean; isDisabled?: boolean; content: ReactNode }[];
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  /** Material primary (under-line indicator) vs secondary; ignored where a theme has one style. */
  variant?: 'primary' | 'secondary';
  'aria-label'?: string;
}

/** App-level destinations at the bottom (iOS tab bar / Material navigation bar). */
export interface TabBarProps {
  items: { id: Key; label: string; icon: ReactNode; selectedIcon?: ReactNode; badge?: number | boolean }[];
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  'aria-label'?: string;
}

/** Vertical app navigation (macOS source list / Material navigation drawer or rail). */
export interface SidebarProps {
  sections: { title?: string; items: { id: Key; label: string; icon?: ReactNode; badge?: number | string }[] }[];
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  header?: ReactNode;
  footer?: ReactNode;
  /** Material: rail (icons + small labels). Apple: icon-only. */
  isCollapsed?: boolean;
  'aria-label'?: string;
}

export interface BreadcrumbsProps {
  items: { id: Key; label: string; href?: string }[];
  onAction?: (key: Key) => void;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. Default 1. */
  siblingCount?: number;
}

export interface ToolbarProps {
  'aria-label': string;
  /** Use IconButton, ToggleButton, Button, Separator as children. */
  children: ReactNode;
  orientation?: 'horizontal' | 'vertical';
}

/** Top app bar / iOS navigation bar. */
export interface NavBarProps {
  title: string;
  subtitle?: string;
  /** Leading control, typically a back IconButton. */
  leading?: ReactNode;
  /** Trailing actions, typically IconButtons. */
  actions?: ReactNode;
  /** 'large': iOS large title / Material large top app bar. */
  size?: 'small' | 'medium' | 'large';
  /** Embedded search field under the title. */
  search?: ReactNode;
}

/** Multi-step progress (wizard / checkout). Display + navigation only. */
export interface StepsProps {
  steps: { id: Key; label: string; description?: string }[];
  currentKey: Key;
  onStepPress?: (key: Key) => void;
  orientation?: 'horizontal' | 'vertical';
  /** Names the step list for screen readers. Default "Progress". */
  'aria-label'?: string;
}

export interface LinkProps {
  children: ReactNode;
  href?: string;
  onPress?: () => void;
  isExternal?: boolean;
}

/* -------------------------------------------------------------------- data */

export interface TableColumn<T> {
  id: Key;
  title: string;
  /** Read the cell value for sorting and default rendering. */
  accessor: (row: T) => ReactNode;
  allowsSorting?: boolean;
  isRowHeader?: boolean;
  align?: 'start' | 'end' | 'center';
  /** Initial width in px; columns are resizable when any width is set. */
  width?: number;
}

export interface TableProps<T extends { id: Key } = { id: Key } & Record<string, unknown>> {
  'aria-label': string;
  columns: TableColumn<T>[];
  rows: T[];
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  sortDescriptor?: SortDescriptor;
  onSortChange?: (d: SortDescriptor) => void;
  onRowAction?: (key: Key) => void;
  /** Shown when rows is empty. */
  emptyState?: ReactNode;
  density?: 'compact' | 'regular' | 'spacious';
  /** Allow column resizing by drag. */
  allowsResizing?: boolean;
}

/** Interactive list (iOS grouped list / Material list). */
export interface ListProps {
  'aria-label': string;
  items: {
    id: Key;
    title: string;
    subtitle?: string;
    leading?: ReactNode;
    trailing?: ReactNode;
    /** Show a disclosure chevron (navigates). */
    hasChevron?: boolean;
    isDisabled?: boolean;
  }[];
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  onAction?: (key: Key) => void;
  /** Apple: inset grouped. Material: ignored or adds dividers. */
  variant?: 'plain' | 'inset';
  /** Section header above the list. */
  header?: string;
  footer?: string;
}

export interface TreeNode {
  id: Key;
  label: string;
  icon?: ReactNode;
  children?: TreeNode[];
}

export interface TreeProps {
  'aria-label': string;
  items: TreeNode[];
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  defaultExpandedKeys?: Iterable<Key>;
  onAction?: (key: Key) => void;
}

export interface CardProps {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
  /** Top media: an <img> or any node. */
  media?: ReactNode;
  /** Footer actions. */
  actions?: ReactNode;
  /** Material: elevated / filled / outlined. Apple: glass / plain. */
  variant?: 'elevated' | 'filled' | 'outlined';
  /** Whole card is pressable. */
  onPress?: () => void;
}

export interface AccordionProps {
  items: { id: Key; title: string; content: ReactNode; isDisabled?: boolean }[];
  allowsMultipleExpanded?: boolean;
  defaultExpandedKeys?: Iterable<Key>;
}

export interface AvatarProps {
  name: string;
  src?: string;
  size?: Size | 'xl';
  /** Presence dot. */
  status?: 'online' | 'away' | 'busy' | 'offline';
  /** 'square' for teams, apps and organizations. Default 'circle'. */
  shape?: 'circle' | 'square';
}

export interface AvatarGroupProps {
  people: { name: string; src?: string }[];
  /** Show at most this many, then "+N". */
  max?: number;
  size?: Size;
  /** Default 'circle'. */
  shape?: 'circle' | 'square';
}

export interface BadgeProps {
  /** Number, short text, or omit for a dot. */
  children?: ReactNode;
  tone?: Tone;
  /** Max number before "99+". */
  max?: number;
}

/** Selectable/removable chips (filter chips, input chips, tags). */
export interface TagGroupProps {
  label?: string;
  items: { id: Key; label: string; icon?: ReactNode }[];
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Selection;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Selection) => void;
  /** Shows a remove button on each chip. */
  onRemove?: (keys: Set<ReactKey>) => void;
}

export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  /** Material inset divider. */
  isInset?: boolean;
}

/* ---------------------------------------------------------------- feedback */

export interface ProgressBarProps {
  label?: string;
  /** 0-100. Omit for indeterminate. */
  value?: number;
  showValue?: boolean;
  'aria-label'?: string;
}

export interface ProgressCircleProps {
  /** 0-100. Omit for indeterminate (spinner). */
  value?: number;
  size?: Size;
  'aria-label'?: string;
}

export interface MeterProps {
  label: string;
  value: number;
  minValue?: number;
  maxValue?: number;
  /** Values at or above these switch tone. */
  thresholds?: { warning?: number; critical?: number };
  showValue?: boolean;
  formatOptions?: Intl.NumberFormatOptions;
}

export interface SkeletonProps {
  /** 'text' renders `lines` lines with a short last line. */
  shape?: 'text' | 'rect' | 'circle';
  lines?: number;
  width?: number | string;
  height?: number | string;
}

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

/* ------------------------------------------------------------------ layout */
/*
 * Box, Row, Column, Grid, Spacer and Container are theme-neutral and live in
 * layout.tsx. Surface, Text and Heading change look per theme, so they are here.
 */

/**
 * A panel in the theme's own material.
 * Material: surface-container roles + elevation. Apple: grouped backgrounds,
 * frosted or Liquid Glass for 'floating'. Brutal: framed slab with hard shadow.
 */
export interface SurfaceProps {
  children?: ReactNode;
  /**
   * base: same as the page. raised: a card above the page. sunken: an inset
   * well. floating: an overlay-style panel (glass on Apple, high elevation on Material).
   */
  variant?: 'base' | 'raised' | 'sunken' | 'floating';
  padding?: Space;
  /** Default: the theme's own corner for this variant. */
  radius?: Radius;
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav';
  width?: 'auto' | 'full' | 'fit';
  'aria-label'?: string;
}

export type TextTone = 'default' | 'muted' | 'subtle' | 'accent' | 'positive' | 'warning' | 'critical';

/** Body text in the theme's type scale (size, line height, tracking, font). */
export interface TextProps {
  children: ReactNode;
  /** body: running text. label: UI labels. caption: small supporting text. code: monospace. */
  variant?: 'body' | 'label' | 'caption' | 'code';
  size?: 'sm' | 'md' | 'lg';
  weight?: 'regular' | 'medium' | 'bold';
  tone?: TextTone;
  align?: 'start' | 'center' | 'end';
  /** true: one line with ellipsis. A number: clamp to that many lines. */
  truncate?: boolean | number;
  as?: 'span' | 'p' | 'div' | 'label' | 'strong' | 'em' | 'code' | 'small';
}

/** Headings in the theme's type scale. level sets semantics; size sets looks. */
export interface HeadingProps {
  children: ReactNode;
  /** h1-h6. Default 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Visual size; defaults from level (1: xl, 2: lg, 3: md, 4: sm, 5-6: xs).
   * Material: display/headline/title roles. Apple: largeTitle/title1-3/headline.
   */
  size?: 'display' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
  tone?: TextTone;
  align?: 'start' | 'center' | 'end';
  truncate?: boolean | number;
}

/* --------------------------------------------------------------- registry */

/**
 * The full list. Adding a key here adds a component to every theme;
 * TypeScript then flags each theme that has not implemented it.
 */
export interface ComponentPropsMap {
  Button: ButtonProps;
  IconButton: IconButtonProps;
  ToggleButton: ToggleButtonProps;
  Fab: FabProps;
  Switch: SwitchProps;
  Checkbox: CheckboxProps;
  CheckboxGroup: CheckboxGroupProps;
  RadioGroup: RadioGroupProps;
  Slider: SliderProps;
  TextField: TextFieldProps;
  SearchField: SearchFieldProps;
  NumberField: NumberFieldProps;
  OtpField: OtpFieldProps;

  Select: SelectProps;
  ComboBox: ComboBoxProps;
  TagField: TagFieldProps;
  DatePicker: DatePickerProps;
  DateRangePicker: DateRangePickerProps;
  Calendar: CalendarProps;
  TimeField: TimeFieldProps;
  ColorPicker: ColorPickerProps;
  SegmentedControl: SegmentedControlProps;

  Dialog: DialogProps;
  Sheet: SheetProps;
  Popover: PopoverProps;
  Tooltip: TooltipProps;
  Menu: MenuProps;
  ContextMenu: ContextMenuProps;
  ToastRegion: ToastRegionProps;
  Alert: AlertProps;
  CommandPalette: CommandPaletteProps;

  Tabs: TabsProps;
  TabBar: TabBarProps;
  Sidebar: SidebarProps;
  Breadcrumbs: BreadcrumbsProps;
  Pagination: PaginationProps;
  Toolbar: ToolbarProps;
  NavBar: NavBarProps;
  Steps: StepsProps;
  Link: LinkProps;

  Table: TableProps;
  List: ListProps;
  Tree: TreeProps;
  Card: CardProps;
  Accordion: AccordionProps;
  Avatar: AvatarProps;
  AvatarGroup: AvatarGroupProps;
  Badge: BadgeProps;
  TagGroup: TagGroupProps;
  Separator: SeparatorProps;

  ProgressBar: ProgressBarProps;
  ProgressCircle: ProgressCircleProps;
  Meter: MeterProps;
  Skeleton: SkeletonProps;
  EmptyState: EmptyStateProps;

  Surface: SurfaceProps;
  Text: TextProps;
  Heading: HeadingProps;
}

export type ComponentName = keyof ComponentPropsMap;

/** Groups, used by the catalog sidebar and to split theme work. */
export const componentGroups: Record<string, ComponentName[]> = {
  Actions: ['Button', 'IconButton', 'ToggleButton', 'Fab', 'SegmentedControl'],
  Selection: ['Switch', 'Checkbox', 'CheckboxGroup', 'RadioGroup', 'Slider'],
  'Text input': ['TextField', 'SearchField', 'NumberField', 'OtpField', 'TagField'],
  Pickers: ['Select', 'ComboBox', 'DatePicker', 'DateRangePicker', 'Calendar', 'TimeField', 'ColorPicker'],
  Overlays: ['Dialog', 'Sheet', 'Popover', 'Tooltip', 'Menu', 'ContextMenu', 'CommandPalette'],
  Feedback: ['ToastRegion', 'Alert', 'ProgressBar', 'ProgressCircle', 'Meter', 'Skeleton', 'EmptyState'],
  Navigation: ['Tabs', 'TabBar', 'Sidebar', 'NavBar', 'Breadcrumbs', 'Pagination', 'Toolbar', 'Steps', 'Link'],
  Layout: ['Surface', 'Text', 'Heading'],
  'Data display': ['Table', 'List', 'Tree', 'Card', 'Accordion', 'Avatar', 'AvatarGroup', 'Badge', 'TagGroup', 'Separator'],
};
