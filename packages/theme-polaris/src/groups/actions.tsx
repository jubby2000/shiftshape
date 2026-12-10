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

// Polaris: Button, IconButton, ToggleButton, Fab, SegmentedControl. Styles in ../styles/actions.css.
//
// Contract variant -> Polaris variant (polaris-react Button):
//   primary -> primary, secondary -> secondary (the bevelled white button),
//   outline -> secondary with Polaris' flat 1px border (the light-mobile.ts button shadow, no bevel),
//   ghost -> tertiary, elevated -> secondary plus shadow-200.
// Polaris plain / monochromePlain are links; they surface through the Link component, not here.
// Contract size -> sm = micro (24px), md = medium (28px), lg = large (32px); Polaris slim == medium.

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
    'polaris-button',
    `polaris-button--${variant}`,
    tone === 'critical' && 'polaris-button--critical',
    `polaris-button--${size}`,
    isFullWidth && 'polaris-button--full',
  );
  const content = (
    <span className="polaris-button__content">
      {iconStart && <span className="polaris-button__icon">{iconStart}</span>}
      <span className="polaris-button__label">{children}</span>
      {iconEnd && <span className="polaris-button__icon">{iconEnd}</span>}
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
      {isPending && <Spinner />}
    </RButton>
  );
}

function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  isDisabled,
  isSelected,
  onChange,
  onPress,
  'aria-label': ariaLabel,
}: IconButtonProps) {
  const className = cx('polaris-button', 'polaris-button--icon', `polaris-button--${variant}`, `polaris-button--${size}`);
  const body = <span className="polaris-button__icon">{icon}</span>;
  if (isSelected !== undefined || onChange) {
    return (
      <RToggleButton className={className} isSelected={isSelected} onChange={onChange} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel}>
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

/** Polaris Button with `pressed`: a secondary button that sinks (bg-fill-selected, inset shadow). */
function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled }: ToggleButtonProps) {
  return (
    <RToggleButton
      className="polaris-button polaris-button--secondary polaris-button--md"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="polaris-button__content">
        {icon && <span className="polaris-button__icon">{icon}</span>}
        <span className="polaris-button__label">{children}</span>
      </span>
    </RToggleButton>
  );
}

/** Polaris has no FAB. A primary button with a drop shadow (shadow-400), round, on top of content. */
function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton
      className={cx('polaris-button', 'polaris-button--primary', 'polaris-fab', `polaris-fab--${size}`, label && 'polaris-fab--extended')}
      onPress={onPress}
      aria-label={ariaLabel ?? label}
    >
      <span className="polaris-button__content">
        <span className="polaris-button__icon">{icon}</span>
        {label && <span className="polaris-button__label">{label}</span>}
      </span>
    </RButton>
  );
}

/** Polaris ButtonGroup variant="segmented": joined secondary buttons, the selected one pressed. */
function SegmentedControl({ 'aria-label': ariaLabel, items, selectedKey, defaultSelectedKey, onSelectionChange, isFullWidth }: SegmentedControlProps) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      className={cx('polaris-seg', isFullWidth && 'polaris-seg--full')}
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
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className="polaris-button polaris-button--secondary polaris-button--md polaris-seg__item">
          <span className="polaris-button__content">
            {it.icon && <span className="polaris-button__icon">{it.icon}</span>}
            {it.label && <span className="polaris-button__label">{it.label}</span>}
          </span>
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
