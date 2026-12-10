/**
 * The component contract.
 *
 * Every theme implements every component below with these exact props.
 * Apps import the public components from @shiftshape/core and never see a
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
import type { ReactNode, Key as ReactKey, Ref } from 'react';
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
  /** Visible label above the field. */
  label?: string;
  /** Help text shown under the field. */
  description?: string;
  /** Shown and announced when isInvalid is true. */
  errorMessage?: string;
  /** Marks the value as invalid and shows `errorMessage`. */
  isInvalid?: boolean;
  /** Disables the field so it cannot be focused or changed. */
  isDisabled?: boolean;
  /** Marks the field as required for the user and for form validation. */
  isRequired?: boolean;
  /** The value can be read and selected but not changed. */
  isReadOnly?: boolean;
  /** Name of the field when it is submitted in a native HTML form. */
  name?: string;
  /** For fields placed without a visible label (toolbars, tables). */
  'aria-label'?: string;
}

/** A generic item for collection components (Select, Menu, ListBox...). */
export interface Item {
  /** Unique key of the item. Passed to `onAction` and selection callbacks. */
  id: Key;
  /** Text shown for the item. */
  label: string;
  /** Secondary line of text under the label. */
  description?: string;
  /** Icon shown before the label. */
  icon?: ReactNode;
  /** Keyboard shortcut text, e.g. "⌘K". Menus only. */
  shortcut?: string;
  /** Disables the item. */
  isDisabled?: boolean;
  /** Critical styling for destructive menu items. */
  isDestructive?: boolean;
  /**
   * Nested items: a submenu in Menu, a group in Select/ComboBox. For a group, this item is the
   * heading: it is not selectable, and its `id` must be unique across all items (for example
   * 'group:frontend'), because headings and options share one id space.
   */
  children?: Item[];
  /** Section separator before this item. */
  separatorBefore?: boolean;
}

/* ------------------------------------------------------------------ inputs */

export interface ButtonProps {
  /** The button label. */
  children: ReactNode;
  /**
   * Emphasis ladder. Themes map to their native kinds:
   * Material: filled / tonal / outlined / text / elevated.
   * Apple: filled / tinted / bordered / plain / gray.
   * Default 'primary'.
   */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'elevated';
  /** Color role. 'critical' is for destructive actions. Default 'accent'. */
  tone?: 'accent' | 'critical';
  /** Button height and text size. Default 'md'. */
  size?: Size;
  /** Icon shown before the label. */
  iconStart?: ReactNode;
  /** Icon shown after the label. */
  iconEnd?: ReactNode;
  /** Disables the button. */
  isDisabled?: boolean;
  /** Shows a progress indicator and blocks presses, keeping width stable. */
  isPending?: boolean;
  /** Stretches the button to the width of its container. */
  isFullWidth?: boolean;
  /** HTML button type. Use 'submit' inside a form. Default 'button'. */
  type?: 'button' | 'submit' | 'reset';
  /** Called when the button is pressed with mouse, touch, keyboard or screen reader. */
  onPress?: () => void;
  /**
   * Renders a link that looks like this button. For client-side routing, wrap the app
   * in React Aria's `RouterProvider` (see Getting started). `isPending` and `type` are ignored.
   */
  href?: string;
  /** Link target, for example '_blank'. Only with `href`. */
  target?: string;
  /** Link rel, for example 'noopener'. Only with `href`. */
  rel?: string;
  /** Accessible name. Needed only when the button has no visible text. */
  'aria-label'?: string;
  /** For a button that shows and hides something: whether it is shown now. */
  'aria-expanded'?: boolean;
  /** Id of the element this button controls (with aria-expanded). */
  'aria-controls'?: string;
  /** Id of the element that describes the button. */
  'aria-describedby'?: string;
  /** The real <button> (or <a> with href), for focus return and measuring. */
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

export interface IconButtonProps {
  /** The icon to show, for example `<Icon name="settings" />`. */
  icon: ReactNode;
  /** Required: icon buttons have no visible text. */
  'aria-label': string;
  /** Emphasis level of the button. Default 'ghost'. */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  /** Button size. Default 'md'. */
  size?: Size;
  /** Disables the button. */
  isDisabled?: boolean;
  /** Toggle icon buttons (bold, favorite). */
  isSelected?: boolean;
  /** Called when the selected state changes. Only used by toggle icon buttons. */
  onChange?: (isSelected: boolean) => void;
  /** Called when the button is pressed. */
  onPress?: () => void;
}

export interface ToggleButtonProps {
  /** The button label. */
  children: ReactNode;
  /** Icon shown before the label. */
  icon?: ReactNode;
  /** Controlled selected state. */
  isSelected?: boolean;
  /** Initial selected state when uncontrolled. */
  defaultSelected?: boolean;
  /** Called with the new selected state when the user toggles the button. */
  onChange?: (isSelected: boolean) => void;
  /** Disables the button. */
  isDisabled?: boolean;
}

/** Floating action button (Material FAB / Apple prominent round button). */
export interface FabProps {
  /** The icon to show. */
  icon: ReactNode;
  /** When set, the FAB is "extended" and shows this text. */
  label?: string;
  /** Accessible name. Set it when `label` is not given. */
  'aria-label'?: string;
  /** FAB size. */
  size?: Size;
  /** Called when the button is pressed. */
  onPress?: () => void;
}

export interface SwitchProps {
  /** The label shown next to the switch. */
  children?: ReactNode;
  /** Controlled on/off state. */
  isSelected?: boolean;
  /** Initial on/off state when uncontrolled. */
  defaultSelected?: boolean;
  /** Called with the new state when the user flips the switch. */
  onChange?: (isSelected: boolean) => void;
  /** Disables the switch. */
  isDisabled?: boolean;
  /** Name of the field when it is submitted in a native HTML form. */
  name?: string;
}

export interface CheckboxProps {
  /** The label shown next to the checkbox. */
  children?: ReactNode;
  /** Controlled checked state. */
  isSelected?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultSelected?: boolean;
  /** Shows the mixed state (a dash). It overrides the checked look. */
  isIndeterminate?: boolean;
  /** Marks the checkbox as invalid. */
  isInvalid?: boolean;
  /** Disables the checkbox. */
  isDisabled?: boolean;
  /** Called with the new checked state when the user toggles it. */
  onChange?: (isSelected: boolean) => void;
  /** Value submitted with a form, and the value used when inside a group. */
  value?: string;
}

export interface CheckboxGroupProps extends FieldBase {
  /** The checkboxes to show, each with a `value` and a `label`. */
  options: { value: string; label: string; description?: string; isDisabled?: boolean }[];
  /** Controlled list of checked values. */
  value?: string[];
  /** Initial list of checked values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the full list of checked values when it changes. */
  onChange?: (value: string[]) => void;
  /** Direction the options are laid out. Default 'vertical'. */
  orientation?: 'vertical' | 'horizontal';
}

export interface RadioGroupProps extends FieldBase {
  /** The radio buttons to show, each with a `value` and a `label`. */
  options: { value: string; label: string; description?: string; isDisabled?: boolean }[];
  /** Controlled selected value. */
  value?: string;
  /** Initially selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value when the user picks an option. */
  onChange?: (value: string) => void;
  /** Direction the options are laid out. Default 'vertical'. */
  orientation?: 'vertical' | 'horizontal';
}

export interface SliderProps {
  /** Visible label for the slider. */
  label?: string;
  /** A number for one thumb, a [start, end] pair for a range slider. */
  value?: number | number[];
  /** Initial value when uncontrolled. A number, or a [start, end] pair for a range. */
  defaultValue?: number | number[];
  /** Called with the new value while the user drags a thumb. */
  onChange?: (value: number | number[]) => void;
  /** Smallest allowed value. Default 0. */
  minValue?: number;
  /** Largest allowed value. Default 100. */
  maxValue?: number;
  /** Distance between allowed values. Default 1. */
  step?: number;
  /** Show tick marks at each step. */
  showTicks?: boolean;
  /** Show the value next to the label. */
  showValue?: boolean;
  /**
   * `Intl.NumberFormat` options for the displayed value. Units go here too, so the label stays
   * plain: `{ style: 'unit', unit: 'minute' }` shows "45 min", `{ style: 'percent' }` a percentage.
   */
  formatOptions?: Intl.NumberFormatOptions;
  /** Disables the slider. */
  isDisabled?: boolean;
  /** Icons at each end (volume low / high, brightness...). */
  iconStart?: ReactNode;
  /** Icon at the end of the track. */
  iconEnd?: ReactNode;
  /** Direction of the track. Default 'horizontal'. */
  orientation?: 'horizontal' | 'vertical';
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
}

export interface TextFieldProps extends FieldBase {
  /** Controlled value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every edit. */
  onChange?: (value: string) => void;
  /** Hint shown while the field is empty. Do not use it instead of a label. */
  placeholder?: string;
  /** Kind of text, which sets the mobile keyboard and autofill. Default 'text'. */
  type?: 'text' | 'email' | 'password' | 'url' | 'tel';
  /** Renders a growing textarea. */
  isMultiline?: boolean;
  /** Visible lines when `isMultiline` is set. Default 3. */
  rows?: number;
  /** Icon shown inside the field before the text. */
  iconStart?: ReactNode;
  /** Text adornments, e.g. "$" or "kg". */
  prefix?: string;
  /** Text shown after the value, for example "kg". */
  suffix?: string;
  /** Maximum number of characters. */
  maxLength?: number;
  /** Shows "12 / 80" when maxLength is set. */
  showCount?: boolean;
  /** Focuses the field when it first renders. */
  autoFocus?: boolean;
  /**
   * Ref to the real <input> (or <textarea> when `isMultiline`), for the cursor,
   * selection or focus. Read it in effects and handlers, not during render.
   */
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>;
}

export interface SearchFieldProps extends Omit<FieldBase, 'isInvalid' | 'errorMessage'> {
  /** Controlled value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every edit. */
  onChange?: (value: string) => void;
  /** Called with the text when the user presses Enter. */
  onSubmit?: (value: string) => void;
  /** Hint shown while the field is empty. */
  placeholder?: string;
  /** Ref to the real <input>, for the cursor, selection or focus. */
  inputRef?: Ref<HTMLInputElement>;
}

export interface NumberFieldProps extends FieldBase {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Called with the new number when the user edits or steps the value. */
  onChange?: (value: number) => void;
  /** Smallest allowed value. */
  minValue?: number;
  /** Largest allowed value. */
  maxValue?: number;
  /** Amount added or removed by the stepper buttons and arrow keys. */
  step?: number;
  /** `Intl.NumberFormat` options, for example `{ style: 'currency', currency: 'USD' }`. */
  formatOptions?: Intl.NumberFormatOptions;
}

/** One-time code input: N single-character boxes acting as one field. */
export interface OtpFieldProps extends FieldBase {
  /** Number of boxes. Default 6. */
  length?: number;
  /** Controlled value. */
  value?: string;
  /** Called with the current code on every edit. */
  onChange?: (value: string) => void;
  /** Called once with the code when every box is filled. */
  onComplete?: (value: string) => void;
  /** 'numeric' restricts to digits. */
  inputMode?: 'numeric' | 'text';
}

/* ----------------------------------------------------------------- pickers */

/** RAC Select has no read-only mode, so the prop is not offered. */
export interface SelectProps extends Omit<FieldBase, 'isReadOnly'> {
  /** The options to choose from. */
  items: Item[];
  /** Controlled selected item id, or null for no selection. */
  selectedKey?: Key | null;
  /** Initially selected item id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected item. */
  onSelectionChange?: (key: Key | null) => void;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Adds a first option that clears the choice (labelled with the placeholder, or 'None'). */
  isClearable?: boolean;
}

export interface ComboBoxProps extends FieldBase {
  /** The suggestions. They are filtered by the text typed. */
  items: Item[];
  /** Controlled selected item id, or null for no selection. */
  selectedKey?: Key | null;
  /** Initially selected item id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected item. */
  onSelectionChange?: (key: Key | null) => void;
  /** Controlled text in the input. */
  inputValue?: string;
  /** Called with the text on every edit. */
  onInputChange?: (value: string) => void;
  /** Hint shown while the input is empty. */
  placeholder?: string;
  /** Allow a value not in the list. */
  allowsCustomValue?: boolean;
}

/** Multi-value input that turns entries into removable chips. */
export interface TagFieldProps extends FieldBase {
  /** Suggestions shown in a popover while typing. */
  suggestions?: Item[];
  /** Controlled list of tags. */
  value?: string[];
  /** Initial list of tags when uncontrolled. */
  defaultValue?: string[];
  /** Called with the full list of tags when one is added or removed. */
  onChange?: (value: string[]) => void;
  /** Hint shown while the input is empty. */
  placeholder?: string;
}

export interface DatePickerProps extends FieldBase {
  /** Controlled date, or null for no date. */
  value?: DateValue | null;
  /** Initial date when uncontrolled. */
  defaultValue?: DateValue;
  /** Called with the new date, or null when it is cleared. */
  onChange?: (value: DateValue | null) => void;
  /** Earliest date that can be picked. */
  minValue?: DateValue;
  /** Latest date that can be picked. */
  maxValue?: DateValue;
  /** Include a time segment. */
  granularity?: 'day' | 'hour' | 'minute';
}

export interface DateRangePickerProps extends FieldBase {
  /** Controlled range, or null for no range. */
  value?: { start: DateValue; end: DateValue } | null;
  /** Initial range when uncontrolled. */
  defaultValue?: { start: DateValue; end: DateValue };
  /** Called with the new range, or null when it is cleared. */
  onChange?: (value: { start: DateValue; end: DateValue } | null) => void;
  /** Earliest date that can be picked. */
  minValue?: DateValue;
  /** Latest date that can be picked. */
  maxValue?: DateValue;
}

export interface CalendarProps {
  /** Controlled selected date, or null for none. */
  value?: DateValue | null;
  /** Initially selected date when uncontrolled. */
  defaultValue?: DateValue;
  /** Called with the date the user picks. */
  onChange?: (value: DateValue) => void;
  /** Earliest date that can be picked. */
  minValue?: DateValue;
  /** Latest date that can be picked. */
  maxValue?: DateValue;
  /** Dates that cannot be picked. */
  isDateUnavailable?: (date: DateValue) => boolean;
  /** Pick a range instead of one day. Uses the range props below; value/onChange are ignored. */
  isRange?: boolean;
  /** Controlled range when `isRange` is set. */
  rangeValue?: DateRange | null;
  /** Initial range when `isRange` is set and the calendar is uncontrolled. */
  defaultRangeValue?: DateRange;
  /** Called with the range the user picks when `isRange` is set. */
  onRangeChange?: (value: DateRange) => void;
  /** Accessible name for the calendar. */
  'aria-label'?: string;
}

export interface DateRange {
  /** First day of the range. */
  start: DateValue;
  /** Last day of the range. */
  end: DateValue;
}

export interface TimeFieldProps extends FieldBase {
  /** Controlled time, or null for none. */
  value?: Time | null;
  /** Initial time when uncontrolled. */
  defaultValue?: Time;
  /** Called with the new time, or null when it is cleared. */
  onChange?: (value: Time | null) => void;
  /** 12 or 24 hour display. */
  hourCycle?: 12 | 24;
}

export interface ColorPickerProps {
  /** Visible label for the picker. */
  label?: string;
  /** Any CSS color string, e.g. "#3b82f6". */
  value?: string;
  /** Initial color when uncontrolled. */
  defaultValue?: string;
  /** Called with the new color as a hex string. */
  onChange?: (hex: string) => void;
  /** Preset swatches shown under the picker. */
  swatches?: string[];
}

/** Material segmented button / Apple segmented control. Single select. */
export interface SegmentedControlProps {
  /** Required accessible name for the group. */
  'aria-label': string;
  /** The segments. Each has an `id`, and a `label`, an `icon`, or both. */
  items: { id: Key; label?: string; icon?: ReactNode; isDisabled?: boolean }[];
  /** Controlled selected segment id. */
  selectedKey?: Key;
  /** Initially selected segment id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected segment. */
  onSelectionChange?: (key: Key) => void;
  /** Stretches the control to the width of its container. */
  isFullWidth?: boolean;
}

/* ---------------------------------------------------------------- overlays */

export interface DialogProps {
  /** The element that opens the dialog, usually a <Button>. Omit it when you control `isOpen` yourself. */
  trigger?: ReactNode;
  /** Heading of the dialog. */
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Hero icon shown above the title (Material) or beside it. */
  icon?: ReactNode;
  /** Body content. */
  children?: ReactNode;
  /** Footer actions. `close` dismisses the dialog. */
  primaryAction?: { label: string; onPress?: (close: () => void) => void; tone?: 'accent' | 'critical' };
  /** Secondary footer button, usually "Cancel". */
  secondaryAction?: { label: string; onPress?: (close: () => void) => void };
  /** 'alert' blocks outside click and Escape until an action is chosen. */
  role?: 'dialog' | 'alertdialog';
  /** Width of the dialog. 'fullscreen' fills the viewport. Default 'md'. */
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  /** Controlled open state. Use it with `onOpenChange` instead of a trigger click. */
  isOpen?: boolean;
  /** Called when the dialog opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
}

/** Edge-attached panel: iOS sheet / Material bottom sheet or side sheet. */
export interface SheetProps {
  /** The element that opens the sheet, usually a <Button>. Omit it when you control `isOpen` yourself. */
  trigger?: ReactNode;
  /** Heading of the sheet. */
  title?: string;
  /** Sheet content. */
  children: ReactNode;
  /** Edge the sheet attaches to. Defaults to the theme's convention (e.g. bottom on iOS, end on desktop systems). */
  placement?: 'bottom' | 'end' | 'start';
  /**
   * Bottom sheets: allowed heights as fractions of the viewport. Today every theme
   * uses the smallest as the minimum and the largest as the maximum height; drag
   * snapping between detents is not implemented yet.
   */
  detents?: number[];
  /** Show the drag handle (bottom placement). */
  showHandle?: boolean;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Called when the sheet opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * false: a side panel that sits over the page without a scrim or focus trap, so the page
   * stays usable (a study panel beside an editor). Escape still closes it while it has focus.
   * Bottom placement always stays modal. For a panel that should push the page over instead
   * of covering it inside a page layout, use AppShell's `aside` (with `asideOpen`). Default true.
   */
  isModal?: boolean;
  /**
   * With `isModal={false}`: push the page over by the panel's width instead of covering it, so
   * nothing is hidden behind the panel. On viewports under 900px it covers, as there is no room. Default false.
   */
  pushContent?: boolean;
}

export interface PopoverProps {
  /** The element that opens the popover, usually a <Button>. */
  trigger: ReactNode;
  /** Popover content. */
  children: ReactNode;
  /** Optional heading inside the popover. */
  title?: string;
  /** Side of the trigger where the popover appears. Default 'bottom'. */
  placement?: 'top' | 'bottom' | 'start' | 'end';
  /**
   * Shows an arrow pointing at the trigger. Themes whose real system never draws
   * one ignore it (Polaris; Apple in Liquid Glass mode).
   */
  showArrow?: boolean;
}

export interface TooltipProps {
  /** The element that shows the tooltip on hover/focus. Must be focusable. */
  children: ReactNode;
  /** The tooltip text or node. */
  content: ReactNode;
  /** Material "rich tooltip": title + body + optional action. */
  title?: string;
  /** Optional action button, shown in rich tooltips. */
  action?: { label: string; onPress: () => void };
  /** Side of the trigger where the tooltip appears. Default 'top'. */
  placement?: 'top' | 'bottom' | 'start' | 'end';
}

export interface MenuProps {
  /** The element that opens the menu, usually a <Button> or <IconButton>. */
  trigger: ReactNode;
  /** The menu items. An item with `children` opens a submenu. */
  items: Item[];
  /** Called with the id of the item the user chooses. */
  onAction?: (key: Key) => void;
  /** Checkable menu: shows check marks on selected items. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Controlled ids of the checked items when `selectionMode` is set. */
  selectedKeys?: Iterable<Key>;
  /** Called with the new set of checked items. */
  onSelectionChange?: (keys: Selection) => void;
  /** Where the menu opens relative to the trigger. Default 'bottom start'. */
  placement?: 'bottom start' | 'bottom end' | 'top start' | 'top end';
}

/** Right-click / long-press menu on a region. */
export interface ContextMenuProps {
  /** The region that opens the menu on right-click or long press. */
  children: ReactNode;
  /** The menu items. */
  items: Item[];
  /** Called with the id of the item the user chooses. */
  onAction?: (key: Key) => void;
}

export interface ToastOptions {
  /** Main message of the toast. */
  title: string;
  /** Secondary line under the title. */
  description?: string;
  /** Color role. */
  tone?: Tone;
  /** Optional action button in the toast. */
  action?: { label: string; onPress: () => void };
  /** Milliseconds. Default 5000. 0 keeps it until dismissed. */
  timeout?: number;
}

/** Renders the toast stack. Place once near the app root. */
export interface ToastRegionProps {
  /** Where the toast stack sits. Defaults to the theme's convention (e.g. bottom on Material, top on iOS). */
  placement?: 'top' | 'bottom' | 'top end' | 'bottom end';
}

/** Inline, in-flow message (not floating). */
export interface AlertProps {
  /** Color role. Default 'neutral'. */
  tone?: Tone;
  /** Heading of the alert. Can hold counts or a Badge. Omit it for a one-line alert with only `children`. */
  title?: ReactNode;
  /** Body text. */
  children?: ReactNode;
  /** Optional action button. */
  action?: { label: string; onPress: () => void };
  /** When set, a dismiss button is shown and this is called when it is pressed. */
  onDismiss?: () => void;
}

/** ⌘K launcher: a searchable list of commands in a modal. */
export interface CommandPaletteProps {
  /** Controlled open state. */
  isOpen?: boolean;
  /** Called when the palette opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Open on ⌘K / Ctrl+K. Default true. */
  bindShortcut?: boolean;
  /** Hint in the search input. Default 'Search or type a command…'. */
  placeholder?: string;
  /** Top-level items with children render as titled sections. */
  items: Item[];
  /** Called with the id of the command the user runs. */
  onAction?: (key: Key) => void;
}

/* -------------------------------------------------------------- navigation */

export interface TabsProps {
  /** The tabs. Each has a `label` and its panel `content`. */
  tabs: { id: Key; label: string; icon?: ReactNode; badge?: number | boolean; isDisabled?: boolean; content: ReactNode }[];
  /** Controlled selected tab id. */
  selectedKey?: Key;
  /** Initially selected tab id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected tab. */
  onSelectionChange?: (key: Key) => void;
  /** Material primary (under-line indicator) vs secondary; ignored where a theme has one style. */
  variant?: 'primary' | 'secondary';
  /** Accessible name for the tab list. */
  'aria-label'?: string;
}

/** App-level destinations at the bottom (iOS tab bar / Material navigation bar). */
export interface TabBarProps {
  /** The destinations. Each has a `label` and an `icon`. */
  items: { id: Key; label: string; icon: ReactNode; selectedIcon?: ReactNode; badge?: number | boolean }[];
  /** Controlled selected item id. */
  selectedKey?: Key;
  /** Initially selected item id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected item. */
  onSelectionChange?: (key: Key) => void;
  /** Accessible name for the navigation. */
  'aria-label'?: string;
}

/** Vertical app navigation (macOS source list / Material navigation drawer or rail). */
export interface SidebarProps {
  /** Groups of navigation items, each group with an optional `title`. */
  sections: { title?: string; items: { id: Key; label: string; icon?: ReactNode; badge?: number | string }[] }[];
  /** Controlled selected item id. */
  selectedKey?: Key;
  /** Initially selected item id when uncontrolled. */
  defaultSelectedKey?: Key;
  /** Called with the id of the newly selected item. */
  onSelectionChange?: (key: Key) => void;
  /** Content above the items, such as a logo or an account switcher. */
  header?: ReactNode;
  /** Content below the items. */
  footer?: ReactNode;
  /** Material: rail (icons + small labels). Apple: icon-only. */
  isCollapsed?: boolean;
  /** Accessible name for the navigation. */
  'aria-label'?: string;
}

export interface BreadcrumbsProps {
  /** The path, from the root to the current page. The last item is the current page. */
  items: { id: Key; label: string; href?: string }[];
  /** Called with the id of the item the user presses. Use it for client-side routing. */
  onAction?: (key: Key) => void;
}

export interface PaginationProps {
  /** Current page, starting at 1. */
  page: number;
  /** Total number of pages. */
  totalPages: number;
  /** Called with the page the user chooses. */
  onPageChange: (page: number) => void;
  /**
   * Pages shown on each side of the current page. Ignored by themes whose real
   * pagination is a previous/next pair with no page numbers (Polaris). Default 1.
   */
  siblingCount?: number;
}

export interface ToolbarProps {
  /** Required accessible name for the toolbar. */
  'aria-label': string;
  /** Use IconButton, ToggleButton, Button, Separator as children. */
  children: ReactNode;
  /** Direction of the toolbar. Default 'horizontal'. */
  orientation?: 'horizontal' | 'vertical';
}

/** Top app bar / iOS navigation bar. */
export interface NavBarProps {
  /** Title of the current screen. */
  title: string;
  /** Smaller text under the title. */
  subtitle?: string;
  /** Leading control, typically a back IconButton. */
  leading?: ReactNode;
  /** Trailing actions, typically IconButtons. */
  actions?: ReactNode;
  /** 'large': iOS large title / Material large top app bar. Default 'small'. */
  size?: 'small' | 'medium' | 'large';
  /** Embedded search field under the title. */
  search?: ReactNode;
}

/** Multi-step progress (wizard / checkout). Display + navigation only. */
export interface StepsProps {
  /** The steps, in order. */
  steps: { id: Key; label: string; description?: string }[];
  /** Id of the current step. */
  currentKey: Key;
  /** Called with the id of a step when the user presses it. */
  onStepPress?: (key: Key) => void;
  /** Direction of the step list. Default 'horizontal'. */
  orientation?: 'horizontal' | 'vertical';
  /** Names the step list for screen readers. Default "Progress". */
  'aria-label'?: string;
}

export interface LinkProps {
  /** The link text. */
  children: ReactNode;
  /** Destination URL. */
  href?: string;
  /** Called when the link is pressed. Use it for client-side routing. */
  onPress?: () => void;
  /** Marks the link as external. */
  isExternal?: boolean;
}

/* -------------------------------------------------------------------- data */

export interface TableColumn<T> {
  /** Unique id of the column. Used as the sort key. */
  id: Key;
  /** Header text. */
  title: string;
  /** Read the cell value for sorting and default rendering. */
  accessor: (row: T) => ReactNode;
  /** Makes the header sortable. Pair with `sortDescriptor` and `onSortChange` on the table. */
  allowsSorting?: boolean;
  /** Marks this column as the row's label for screen readers. Set it on one column. */
  isRowHeader?: boolean;
  /** Horizontal alignment of the column's cells. Use 'end' for numbers. */
  align?: 'start' | 'end' | 'center';
  /** Initial width in px; columns are resizable when any width is set. */
  width?: number;
}

export interface TableProps<T extends { id: Key } = { id: Key } & Record<string, unknown>> {
  /** Required accessible name for the table. */
  'aria-label': string;
  /** Column definitions. */
  columns: TableColumn<T>[];
  /** The data. Each row needs a unique `id`. */
  rows: T[];
  /** Whether rows can be selected, and how many. Default 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Controlled selection. */
  selectedKeys?: Selection;
  /** Called with the new selection. */
  onSelectionChange?: (keys: Selection) => void;
  /** Current sort: the column id and direction. */
  sortDescriptor?: SortDescriptor;
  /** Called when the user sorts a column. */
  onSortChange?: (d: SortDescriptor) => void;
  /** Called with the row id when the user activates a row. */
  onRowAction?: (key: Key) => void;
  /** Shown when rows is empty. */
  emptyState?: ReactNode;
  /** Row height. Default 'regular'. */
  density?: 'compact' | 'regular' | 'spacious';
  /** Allow column resizing by drag. */
  allowsResizing?: boolean;
  /**
   * Makes a row a link: return its URL, or undefined for rows that are not links.
   * Pressing the row navigates (use React Aria's `RouterProvider` for client-side routing).
   */
  rowHref?: (row: T) => string | undefined;
  /**
   * Tints a row by status: return a tone, or undefined for a plain row. 'neutral'
   * dims the row (closed or archived items); the others add a light wash of the tone color.
   */
  rowTone?: (row: T) => Tone | undefined;
  /**
   * A totals row after the data, keyed by column id, for example `{ client: 'Total', amount: '$2,310' }`.
   * It stays last when sorting and cannot be selected.
   */
  footerRow?: Partial<Record<Key, ReactNode>>;
}

/** Interactive list (iOS grouped list / Material list). */
export interface ListProps {
  /** Required accessible name for the list. */
  'aria-label': string;
  /** The rows. Each has a `title`, and optional `subtitle`, `leading` and `trailing` content. */
  items: {
    id: Key;
    title: string;
    subtitle?: string;
    leading?: ReactNode;
    trailing?: ReactNode;
    /** Show a disclosure chevron (navigates). */
    hasChevron?: boolean;
    /** Makes the row a link. Use React Aria's RouterProvider for client-side routing. */
    href?: string;
    isDisabled?: boolean;
  }[];
  /** Whether rows can be selected, and how many. Default 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Controlled selection. */
  selectedKeys?: Selection;
  /** Called with the new selection. */
  onSelectionChange?: (keys: Selection) => void;
  /** Called with the row id when the user activates a row. */
  onAction?: (key: Key) => void;
  /** Apple: inset grouped. Material: ignored or adds dividers. */
  variant?: 'plain' | 'inset';
  /** Section header above the list. */
  header?: string;
  /** Helper text below the list. */
  footer?: string;
}

export interface TreeNode {
  /** Unique id of the node. */
  id: Key;
  /** Text shown for the node. */
  label: string;
  /** Icon shown before the label. */
  icon?: ReactNode;
  /** Child nodes. A node with children can be expanded. */
  children?: TreeNode[];
}

export interface TreeProps {
  /** Required accessible name for the tree. */
  'aria-label': string;
  /** The top-level nodes. */
  items: TreeNode[];
  /** Whether nodes can be selected, and how many. Default 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Controlled selection. */
  selectedKeys?: Selection;
  /** Called with the new selection. */
  onSelectionChange?: (keys: Selection) => void;
  /** Ids of the nodes that start expanded. */
  defaultExpandedKeys?: Iterable<Key>;
  /** Called with the node id when the user activates a node. */
  onAction?: (key: Key) => void;
}

export interface CardProps {
  /** Card body. */
  children?: ReactNode;
  /** Heading of the card. */
  title?: string;
  /** Smaller text under the title. */
  subtitle?: string;
  /** Top media: an <img> or any node. */
  media?: ReactNode;
  /** Footer actions. */
  actions?: ReactNode;
  /** One control at the end of the title row, usually an IconButton or a Menu. Needs `title`. */
  headerAction?: ReactNode;
  /** Material: elevated / filled / outlined. Apple: glass / plain. Default 'elevated'. */
  variant?: 'elevated' | 'filled' | 'outlined';
  /** Whole card is pressable. */
  onPress?: () => void;
}

export interface AccordionProps {
  /**
   * The sections. Each has a `title` (text, or text with a count or Badge) and its `content`.
   * `textValue` is the plain name used for type-ahead; set it when the title is not a string.
   */
  items: { id: Key; title: ReactNode; textValue?: string; content: ReactNode; isDisabled?: boolean }[];
  /** Lets more than one section be open at a time. */
  allowsMultipleExpanded?: boolean;
  /** Ids of the sections that start open. */
  defaultExpandedKeys?: Iterable<Key>;
}

export interface AvatarProps {
  /** Full name. Used for the initials and the accessible name. */
  name: string;
  /** Image URL. Initials are shown when there is none. */
  src?: string;
  /** Avatar size. */
  size?: Size | 'xl';
  /** Presence dot. */
  status?: 'online' | 'away' | 'busy' | 'offline';
  /** 'square' for teams, apps and organizations. Default 'circle'. */
  shape?: 'circle' | 'square';
}

export interface AvatarGroupProps {
  /** The people to show, in order. */
  people: { name: string; src?: string }[];
  /** Show at most this many, then "+N". */
  max?: number;
  /** Size of each avatar. Default 'md'. */
  size?: Size;
  /** Default 'circle'. */
  shape?: 'circle' | 'square';
}

export interface BadgeProps {
  /** Number, short text, or omit for a dot. */
  children?: ReactNode;
  /** Color role. */
  tone?: Tone;
  /** Max number before "99+". */
  max?: number;
  /**
   * 'subtle' is one step quieter than the theme's own badge: a tinted fill where the theme's
   * badge is solid, an outline where it is already tinted. Use it for labels such as difficulty.
   * Default 'solid'.
   */
  variant?: 'solid' | 'subtle';
}

/** Selectable/removable chips (filter chips, input chips, tags). */
export interface TagGroupProps {
  /** Visible label for the group. */
  label?: string;
  /** The tags. */
  items: { id: Key; label: string; icon?: ReactNode }[];
  /** Whether tags can be selected, and how many. Default 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Controlled selection. */
  selectedKeys?: Selection;
  /** Ids of the tags that start selected. */
  defaultSelectedKeys?: Iterable<Key>;
  /** Called with the new selection. */
  onSelectionChange?: (keys: Selection) => void;
  /** Keeps at least one tag selected: pressing the only selected tag does nothing. */
  disallowEmptySelection?: boolean;
  /** Shows a remove button on each chip. */
  onRemove?: (keys: Set<ReactKey>) => void;
}

export interface SeparatorProps {
  /** Direction of the line. Inside a Toolbar it follows the toolbar. */
  orientation?: 'horizontal' | 'vertical';
  /** Material inset divider. */
  isInset?: boolean;
}

/* ---------------------------------------------------------------- feedback */

export interface ProgressBarProps {
  /** Visible label for the bar. */
  label?: string;
  /** 0-100. Omit for indeterminate. */
  value?: number;
  /** Shows the value as a percentage. */
  showValue?: boolean;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
}

export interface ProgressCircleProps {
  /** 0-100. Omit for indeterminate (spinner). */
  value?: number;
  /** Size of the circle. Default 'md'. */
  size?: Size;
  /** Accessible name. Describes what is loading. */
  'aria-label'?: string;
}

export interface MeterProps {
  /** Visible label for the meter. */
  label: string;
  /** Current value. */
  value: number;
  /** Value at the start of the scale. Default 0. */
  minValue?: number;
  /** Value at the end of the scale. Default 100. */
  maxValue?: number;
  /** Values at or above these switch tone. */
  thresholds?: { warning?: number; critical?: number };
  /** Shows the value next to the label. */
  showValue?: boolean;
  /**
   * `Intl.NumberFormat` options for the displayed value. The value shows as a percentage of the
   * scale by default; pass `{ style: 'decimal' }` for the raw number, or
   * `{ style: 'unit', unit: 'minute' }` for a unit.
   */
  formatOptions?: Intl.NumberFormatOptions;
  /** Help text under the meter. */
  description?: string;
}

export interface SkeletonProps {
  /** 'text' renders `lines` lines with a short last line. Default 'text'. */
  shape?: 'text' | 'rect' | 'circle';
  /** Number of lines when `shape` is 'text'. Default 3. */
  lines?: number;
  /** Width in px (number) or any CSS length (string). */
  width?: number | string;
  /** Height in px (number) or any CSS length (string). */
  height?: number | string;
}

export interface EmptyStateProps {
  /** Illustration or icon shown above the title. */
  icon?: ReactNode;
  /** Short headline. */
  title: string;
  /** One or two sentences that explain what to do next. */
  description?: string;
  /** Call to action, usually a <Button>. */
  action?: ReactNode;
  /** 'sm' for inside a card, panel or table: smaller icon, title and padding. Default 'md'. */
  size?: 'sm' | 'md';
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
  /** Content of the surface. */
  children?: ReactNode;
  /**
   * base: same as the page. raised: a card above the page. sunken: an inset
   * well. floating: an overlay-style panel (glass on Apple, high elevation on Material).
   */
  variant?: 'base' | 'raised' | 'sunken' | 'floating';
  /** Inner spacing step. When omitted, the padding depends on how many surfaces deep this one is (see the layout guide). */
  padding?: Space;
  /** Default: the theme's own corner for this variant. */
  radius?: Radius;
  /** HTML element to render. Default 'div'. */
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav';
  /** 'full' fills the parent, 'fit' shrinks to the content. */
  width?: 'auto' | 'full' | 'fit';
  /** Accessible name. Use it with `as="section"` or `as="nav"`. */
  'aria-label'?: string;
}

export type TextTone = 'default' | 'muted' | 'subtle' | 'accent' | 'positive' | 'warning' | 'critical';

/** Body text in the theme's type scale (size, line height, tracking, font). */
export interface TextProps {
  /** The text. */
  children: ReactNode;
  /** body: running text. label: UI labels. caption: small supporting text. code: monospace. */
  variant?: 'body' | 'label' | 'caption' | 'code';
  /** Size within the chosen variant. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** Font weight. The theme's own weight is used when omitted. */
  weight?: 'regular' | 'medium' | 'bold';
  /** Color role. Default 'default'. */
  tone?: TextTone;
  /** Text alignment. */
  align?: 'start' | 'center' | 'end';
  /** true: one line with ellipsis. A number: clamp to that many lines. */
  truncate?: boolean | number;
  /** HTML element to render. Default 'span'. */
  as?: 'span' | 'p' | 'div' | 'label' | 'strong' | 'em' | 'code' | 'small';
  /** 'tabular': every digit the same width, so clocks and counters do not jitter. */
  numeric?: 'tabular';
  /** 'pre-wrap' keeps line breaks and spaces from the text; 'nowrap' keeps it on one line. */
  whiteSpace?: 'pre-wrap' | 'nowrap';
}

/** Headings in the theme's type scale. level sets semantics; size sets looks. */
export interface HeadingProps {
  /** The heading text. */
  children: ReactNode;
  /** h1-h6. Default 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Visual size; defaults from level (1: xl, 2: lg, 3: md, 4: sm, 5-6: xs).
   * Material: display/headline/title roles. Apple: largeTitle/title1-3/headline.
   */
  size?: 'display' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
  /** Color role. Default 'default'. */
  tone?: TextTone;
  /** Text alignment. */
  align?: 'start' | 'center' | 'end';
  /** true: one line with an ellipsis. A number: clamp to that many lines. */
  truncate?: boolean | number;
  /** 'tabular': every digit the same width, so timers and scores do not jitter. */
  numeric?: 'tabular';
}

/* --------------------------------------------------------------- app shell */
/*
 * AppShell itself lives in core (app-shell.tsx): it is layout and behavior, the
 * same in every theme, and uses the theme's Sheet for the narrow-screen drawer.
 * Masthead and Footer change look per theme, so they are here.
 */

/** The app's top bar: brand, top-level navigation, search and actions. */
export interface MastheadProps {
  /** App or product name, shown next to the logo. */
  title?: string;
  /** Logo or brand mark, shown before the title. */
  logo?: ReactNode;
  /** Called when the logo or title is pressed (e.g. go home). */
  onTitlePress?: () => void;
  /** Top-level destinations shown in the bar on wide screens. */
  nav?: { id: Key; label: string; href?: string }[];
  /** The current destination in `nav`. */
  currentNavKey?: Key;
  /** Called when a `nav` item is pressed. */
  onNavigate?: (key: Key) => void;
  /** A SearchField (or anything) placed in the bar. */
  search?: ReactNode;
  /** Trailing actions, typically IconButtons, a Menu or an Avatar. */
  actions?: ReactNode;
  /**
   * The button that opens and closes the AppShell sidebar. 'auto' shows it only
   * when the sidebar is a drawer (narrow screens). Default 'auto'.
   */
  menuButton?: 'auto' | 'always' | 'never';
  /** Accessible name of the bar. Default 'Main'. */
  'aria-label'?: string;
}

/** The app's footer: a compact single row, or full link columns. */
export interface FooterProps {
  /** Free content, rendered before the links. */
  children?: ReactNode;
  /** Link columns, shown in the 'full' variant. */
  sections?: { title: string; links: { label: string; href?: string; onPress?: () => void }[] }[];
  /** Links in the bottom row (privacy, terms, status...). */
  links?: { label: string; href?: string; onPress?: () => void }[];
  /** Legal line, e.g. "© 2026 Orbit, Inc." */
  legal?: string;
  /** Logo shown in the 'full' variant. */
  logo?: ReactNode;
  /** 'compact' for app screens, 'full' for marketing or docs pages. Default 'compact'. */
  variant?: 'compact' | 'full';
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

  Masthead: MastheadProps;
  Footer: FooterProps;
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
  'App shell': ['Masthead', 'Footer'],
  'Data display': ['Table', 'List', 'Tree', 'Card', 'Accordion', 'Avatar', 'AvatarGroup', 'Badge', 'TagGroup', 'Separator'],
};
