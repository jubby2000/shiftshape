'use client';
import { Button as RButton, Link as RLink, ToggleButton as RToggleButton, ToggleButtonGroup, type Selection } from 'react-aria-components';
import type {
  ButtonProps,
  FabProps,
  IconButtonProps,
  Key,
  SegmentedControlProps,
  Size,
  ThemeComponents,
  ToggleButtonProps,
} from '@shiftshape/core';
import { Spinner, cx } from '../lib/parts';

// Linear: Button, IconButton, ToggleButton, Fab, SegmentedControl. Styles in ../styles/actions.css.
// Heights 24 / 28 / 32 (sm / md / lg), 13px label at weight 510, 6px corner, accent focus ring.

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
  const cls = cx('ln-focusable ln-button', `ln-button--${variant}`, `ln-button--${tone}`, `ln-button--${size}`, isFullWidth && 'ln-button--full');
  const content = (
    <span className="ln-button__content">
      {iconStart && <span className="ln-button__icon">{iconStart}</span>}
      <span className="ln-button__label">{children}</span>
      {iconEnd && <span className="ln-button__icon">{iconEnd}</span>}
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

function IconButton({ icon, variant = 'ghost', size = 'md', isDisabled, isSelected, onChange, onPress, 'aria-label': ariaLabel }: IconButtonProps) {
  const className = cx('ln-focusable ln-button ln-button--icon', `ln-button--${variant}`, 'ln-button--accent', `ln-button--${size}`);
  const body = <span className="ln-button__icon">{icon}</span>;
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

function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled, ...rest }: ToggleButtonProps) {
  // Core injects `size` in compact regions (rule 14) even though the contract has no such prop.
  const size = (rest as { size?: Size }).size ?? 'md';
  return (
    <RToggleButton
      className={cx('ln-focusable ln-button ln-button--outline ln-button--accent ln-toggle', `ln-button--${size}`)}
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="ln-button__content">
        {icon && <span className="ln-button__icon">{icon}</span>}
        <span className="ln-button__label">{children}</span>
      </span>
    </RToggleButton>
  );
}

/** Linear has no FAB. This is a compact floating accent button with the high shadow. */
function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton className={cx('ln-focusable ln-fab', `ln-fab--${size}`, label && 'ln-fab--extended')} onPress={onPress} aria-label={ariaLabel ?? label}>
      <span className="ln-fab__icon">{icon}</span>
      {label && <span className="ln-fab__label">{label}</span>}
    </RButton>
  );
}

/** Linear's view switcher (List / Board / Timeline): a recessed track with a raised selected pill. */
function SegmentedControl({ 'aria-label': ariaLabel, items, selectedKey, defaultSelectedKey, onSelectionChange, isFullWidth }: SegmentedControlProps) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      className={cx('ln-seg', isFullWidth && 'ln-seg--full')}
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
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className="ln-focusable ln-seg__item">
          {it.icon && <span className="ln-button__icon">{it.icon}</span>}
          {it.label && <span className="ln-seg__label">{it.label}</span>}
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
