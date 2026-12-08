'use client';
import type { ComponentType } from 'react';
import type { ComponentName, ComponentPropsMap, TableProps, Key } from './contract';
import { useTheme } from './theme';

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

function create<K extends ComponentName>(name: K): ComponentType<ComponentPropsMap[K]> {
  function Themed(props: ComponentPropsMap[K]) {
    const Impl = useTheme().components[name] as ComponentType<ComponentPropsMap[K]> | undefined;
    if (!Impl) return <Missing name={name} />;
    return <Impl {...(props as ComponentPropsMap[K] & object)} />;
  }
  Themed.displayName = `Shapeshift(${name})`;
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

export const Surface = create('Surface');
export const Text = create('Text');
export const Heading = create('Heading');
