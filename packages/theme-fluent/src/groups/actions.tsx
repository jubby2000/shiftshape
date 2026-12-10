'use client';
import { Button as RButton, Link as RLink, ToggleButton as RToggleButton, ToggleButtonGroup, type Selection } from 'react-aria-components';
import type { ButtonProps, FabProps, IconButtonProps, Key, SegmentedControlProps, ThemeComponents, ToggleButtonProps } from '@shiftshape/core';
import { FluentSpinner } from '../lib/spinner';

// Fluent 2: Button, IconButton, ToggleButton, Fab, SegmentedControl. Styles in ../styles/actions.css.
// Contract variant -> Fluent v9 appearance: primary -> primary, secondary -> secondary (the default
// look), outline -> outline, ghost -> subtle, elevated -> secondary + shadow4 (Fluent has no elevated
// button; the shadow is the Card elevation).
const appearance = { primary: 'primary', secondary: 'secondary', outline: 'outline', ghost: 'subtle', elevated: 'secondary' } as const;
const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
const spinnerSize = { sm: 16, md: 20, lg: 24 } as const;

function Button({
  children,
  variant = 'secondary',
  tone = 'accent',
  size = 'md',
  iconStart,
  iconEnd,
  isDisabled,
  isPending,
  isFullWidth,
  type = 'button',
  onPress,
  href,
  target,
  rel,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-controls': ariaControls,
  'aria-describedby': ariaDescribedby,
  ref,
}: ButtonProps) {
  // Passed to the real element: disclosure state, description and the ref (React 19 ref prop).
  const pass = { 'aria-expanded': ariaExpanded, 'aria-controls': ariaControls, 'aria-describedby': ariaDescribedby, ref } as object;
  const look = {
    className: cx('fluent-button', isFullWidth && 'fluent-button--full'),
    'data-appearance': appearance[variant],
    'data-elevated': variant === 'elevated' || undefined,
    'data-tone': tone,
    'data-size': size,
    'data-icon': iconStart || iconEnd ? '' : undefined,
  };
  const content = (
    <span className="fluent-button__content">
      {iconStart && <span className="fluent-button__icon fluent-icon">{iconStart}</span>}
      <span className="fluent-button__label">{children}</span>
      {iconEnd && <span className="fluent-button__icon fluent-icon">{iconEnd}</span>}
    </span>
  );
  if (href) {
    return (
      <RLink {...look} href={href} target={target} rel={rel} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel} {...pass} data-ss-link-button="">
        {content}
      </RLink>
    );
  }
  return (
    <RButton {...look} isDisabled={isDisabled} isPending={isPending} type={type} onPress={onPress} aria-label={ariaLabel} {...pass}>
      {content}
      {isPending && (
        <span className="fluent-button__spinner">
          <FluentSpinner size={spinnerSize[size]} inverted={variant === 'primary'} />
        </span>
      )}
    </RButton>
  );
}

function IconButton({ icon, variant = 'ghost', size = 'md', isDisabled, isSelected, onChange, onPress, 'aria-label': ariaLabel }: IconButtonProps) {
  const common = {
    className: 'fluent-button',
    'data-appearance': appearance[variant],
    'data-tone': 'accent',
    'data-size': size,
    'data-icononly': '',
    'data-icon': '',
    isDisabled,
    onPress,
    'aria-label': ariaLabel,
  } as const;
  const body = <span className="fluent-button__icon fluent-icon">{icon}</span>;
  if (isSelected !== undefined || onChange) {
    return (
      <RToggleButton {...common} isSelected={isSelected} onChange={onChange}>
        {body}
      </RToggleButton>
    );
  }
  return <RButton {...common}>{body}</RButton>;
}

function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled }: ToggleButtonProps) {
  return (
    <RToggleButton
      className="fluent-button"
      data-appearance="secondary"
      data-tone="accent"
      data-size="md"
      data-icon={icon ? '' : undefined}
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="fluent-button__content">
        {icon && <span className="fluent-button__icon fluent-icon">{icon}</span>}
        <span className="fluent-button__label">{children}</span>
      </span>
    </RToggleButton>
  );
}

/** Fluent has no FAB: this is a large circular primary button with shadow8 (brand shadow), per the
 *  elevation guidance for floating action buttons (shadow8, shadow2 when pressed). */
function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton className="fluent-fab" data-size={size} data-extended={label ? '' : undefined} onPress={onPress} aria-label={ariaLabel ?? label}>
      <span className="fluent-fab__icon fluent-icon">{icon}</span>
      {label && <span className="fluent-fab__label">{label}</span>}
    </RButton>
  );
}

/**
 * Fluent has no segmented control. This is a single-select ToggleButton group styled as the v9
 * TabList `subtle-circular` pills (selected: colorBrandBackground2 fill, compound brand stroke).
 * A TabList would announce tabs and imply panels; a segmented control picks a value, which RAC's
 * ToggleButtonGroup exposes as a radio group.
 */
function SegmentedControl({ 'aria-label': ariaLabel, items, selectedKey, defaultSelectedKey, onSelectionChange, isFullWidth }: SegmentedControlProps) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      className={cx('fluent-seg', isFullWidth && 'fluent-seg--full')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKey === undefined ? undefined : [selectedKey]}
      defaultSelectedKeys={defaultSelectedKey === undefined ? undefined : [defaultSelectedKey]}
      onSelectionChange={(keys: Selection) => {
        const k = keys === 'all' ? undefined : [...keys][0];
        if (k !== undefined) onSelectionChange?.(k as Key);
      }}
    >
      {items.map((it) => (
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className="fluent-seg__item" aria-label={it.label ? undefined : String(it.id)}>
          {it.icon && <span className="fluent-seg__icon fluent-icon">{it.icon}</span>}
          {it.label && <span>{it.label}</span>}
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
