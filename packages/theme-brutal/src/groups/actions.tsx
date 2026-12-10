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
import { BlockSpinner, cx } from '../lib/parts';

// Brutal: Button, IconButton, ToggleButton, Fab, SegmentedControl.
// Styles for this group live in ../styles/actions.css.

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
    'brutal-button',
    `brutal-button--${variant}`,
    `brutal-button--${tone}`,
    `brutal-button--${size}`,
    isFullWidth && 'brutal-button--full',
  );
  const content = (
    <span className="brutal-button__content">
      {iconStart && <span className="brutal-button__icon">{iconStart}</span>}
      <span className="brutal-button__label">{children}</span>
      {iconEnd && <span className="brutal-button__icon">{iconEnd}</span>}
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
      {isPending && <BlockSpinner />}
    </RButton>
  );
}

function IconButton({
  icon,
  variant = 'outline',
  size = 'md',
  isDisabled,
  isSelected,
  onChange,
  onPress,
  'aria-label': ariaLabel,
}: IconButtonProps) {
  const className = cx('brutal-button', 'brutal-button--icon', `brutal-button--${variant}`, `brutal-button--accent`, `brutal-button--${size}`);
  const body = <span className="brutal-button__icon">{icon}</span>;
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

function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled }: ToggleButtonProps) {
  return (
    <RToggleButton
      className="brutal-button brutal-button--outline brutal-button--accent brutal-button--md brutal-toggle"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="brutal-button__content">
        {icon ? <span className="brutal-button__icon">{icon}</span> : <span className="brutal-toggle__pip" aria-hidden />}
        <span className="brutal-button__label">{children}</span>
      </span>
    </RToggleButton>
  );
}

function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton
      className={cx('brutal-fab', `brutal-fab--${size}`, label && 'brutal-fab--extended')}
      onPress={onPress}
      aria-label={ariaLabel ?? label}
    >
      <span className="brutal-fab__icon">{icon}</span>
      {label && <span className="brutal-fab__label">{label}</span>}
    </RButton>
  );
}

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
      className={cx('brutal-seg', isFullWidth && 'brutal-seg--full')}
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
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className="brutal-seg__item">
          {it.icon && <span className="brutal-button__icon">{it.icon}</span>}
          {it.label && <span className="brutal-seg__label">{it.label}</span>}
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
