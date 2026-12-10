'use client';
import {
  Button as RButton,
  Link as RLink,
  ToggleButton as RToggleButton,
  ToggleButtonGroup,
  type Selection,
} from 'react-aria-components';
import type {
  ButtonProps,
  FabProps,
  IconButtonProps,
  Key,
  SegmentedControlProps,
  ThemeComponents,
  ToggleButtonProps,
} from '@shiftshape/core';
import { Spinner, cx } from '../lib/parts';

// Geist: Button, IconButton, ToggleButton, Fab, SegmentedControl. Styles in ../styles/actions.css.
//
// Mapping of the contract onto Geist's button types (vercel.com/geist/button):
//   primary + accent    -> default (gray-1000 fill)       primary + critical -> error (red-800)
//   secondary           -> secondary (bg-100 + 1px gray-400 ring)
//   outline             -> transparent with the same ring
//   ghost               -> tertiary (transparent, gray-alpha-200 on hover)
//   elevated            -> secondary + shadow-border-small (the site's `shadow` prop)
//   warning has no contract name; the CSS class .geist-button--warning exists for other groups.
// Geist has no `shape` prop on Button in this contract: IconButton is the square shape (shape="square"),
// Fab is the circle shape (shape="circle").

function Button({
  children,
  variant = 'primary',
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
  const cls = cx(
    'geist-button',
    `geist-button--${variant}`,
    tone === 'critical' && 'geist-button--critical',
    `geist-button--${size}`,
    isFullWidth && 'geist-button--full',
  );
  const content = (
    <span className="geist-button__content">
      {iconStart && <span className="geist-button__icon">{iconStart}</span>}
      <span className="geist-button__label">{children}</span>
      {iconEnd && <span className="geist-button__icon">{iconEnd}</span>}
    </span>
  );
  if (href) {
    return (
      <RLink className={cls} href={href} target={target} rel={rel} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel} {...pass} data-ss-link-button="">
        {content}
      </RLink>
    );
  }
  return (
    <RButton className={cls} isDisabled={isDisabled} isPending={isPending} type={type} onPress={onPress} aria-label={ariaLabel} {...pass}>
      {content}
      {isPending && (
        <span className="geist-button__spinner">
          <Spinner />
        </span>
      )}
    </RButton>
  );
}

function IconButton({
  icon,
  variant = 'secondary',
  size = 'md',
  isDisabled,
  isSelected,
  onChange,
  onPress,
  'aria-label': ariaLabel,
}: IconButtonProps) {
  const className = cx('geist-button', 'geist-button--square', `geist-button--${variant}`, `geist-button--${size}`);
  const body = <span className="geist-button__icon">{icon}</span>;
  if (isSelected !== undefined || onChange) {
    return (
      <RToggleButton
        className={className}
        isSelected={isSelected}
        onChange={onChange}
        isDisabled={isDisabled}
        onPress={onPress}
        aria-label={ariaLabel}
      >
        {body}
      </RToggleButton>
    );
  }
  return (
    <RButton className={className} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel}>
      {body}
    </RButton>
  );
}

// Toggle button: a secondary button whose pressed state fills with gray-alpha-200 and a stronger ring
// (the same selected treatment the Geist Switch segmented control uses: gray-100 fill, 1000 text).
function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled }: ToggleButtonProps) {
  return (
    <RToggleButton
      className="geist-button geist-button--secondary geist-button--md geist-toggle"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="geist-button__content">
        {icon && <span className="geist-button__icon">{icon}</span>}
        <span className="geist-button__label">{children}</span>
      </span>
    </RToggleButton>
  );
}

function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton
      className={cx('geist-button', 'geist-button--primary', 'geist-fab', `geist-button--${size}`, label ? 'geist-fab--extended' : 'geist-button--square')}
      onPress={onPress}
      aria-label={ariaLabel ?? label}
    >
      <span className="geist-button__content">
        <span className="geist-button__icon">{icon}</span>
        {label && <span className="geist-button__label">{label}</span>}
      </span>
    </RButton>
  );
}

// Geist "Switch" (vercel.com/geist/switch): a bordered track (ring gray-alpha-400, 4px padding, 6px radius)
// holding text segments; the selected one gets a gray-100 fill and 4px radius.
function SegmentedControl({
  'aria-label': ariaLabel,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  isFullWidth,
}: SegmentedControlProps) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      className={cx('geist-seg', isFullWidth && 'geist-seg--full')}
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
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className="geist-seg__item">
          {it.icon && <span className="geist-button__icon">{it.icon}</span>}
          {it.label && <span>{it.label}</span>}
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
