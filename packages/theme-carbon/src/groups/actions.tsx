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
import { Loading, cx } from '../lib/parts';

// Carbon: Button, IconButton, ToggleButton, Fab, SegmentedControl. Styles in ../styles/actions.css.
//
// Contract -> Carbon button kind
//   primary           -> primary            (critical: danger)
//   secondary         -> secondary          (critical: danger--tertiary)
//   outline           -> tertiary           (critical: danger--tertiary)
//   ghost             -> ghost              (critical: danger--ghost)
//   elevated          -> secondary          (Carbon has no elevated button; it never uses shadow on buttons)
// Sizes: sm 32, md 40, lg 48 (Carbon's own heights). xl (64) is used by Fab.

type Variant = NonNullable<ButtonProps['variant']>;

export function buttonKind(variant: Variant, tone: 'accent' | 'critical'): string {
  const crit = tone === 'critical';
  switch (variant) {
    case 'primary':
      return crit ? 'danger' : 'primary';
    case 'secondary':
    case 'elevated':
      return crit ? 'danger-tertiary' : 'secondary';
    case 'outline':
      return crit ? 'danger-tertiary' : 'tertiary';
    case 'ghost':
      return crit ? 'danger-ghost' : 'ghost';
  }
}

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
  // Carbon puts the icon at the trailing edge, whatever the app calls it.
  const icon = iconEnd ?? iconStart;
  const kind = buttonKind(variant, tone);
  const cls = cx(
    'carbon-btn',
    `carbon-btn--${kind}`,
    `carbon-btn--${size}`,
    isFullWidth && 'carbon-btn--full',
    // Ghost buttons have no reserved icon slot: the spinner overlays the label to keep the width.
    isPending && !icon && kind.endsWith('ghost') && 'carbon-btn--pending-overlay',
  );
  if (href) {
    return (
      <RLink className={cls} href={href} target={target} rel={rel} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel} {...pass} data-ss-link-button="">
        <span className="carbon-btn__label">{children}</span>
        {icon && <span className="carbon-btn__icon">{icon}</span>}
      </RLink>
    );
  }
  return (
    <RButton className={cls} isDisabled={isDisabled} isPending={isPending} type={type} onPress={onPress} aria-label={ariaLabel} {...pass}>
      <span className="carbon-btn__label">{children}</span>
      {isPending ? (
        <span className="carbon-btn__icon carbon-btn__icon--loading">
          <Loading />
        </span>
      ) : (
        icon && <span className="carbon-btn__icon">{icon}</span>
      )}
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
  const className = cx('carbon-btn', 'carbon-btn--icon', `carbon-btn--${buttonKind(variant, 'accent')}`, `carbon-btn--${size}`);
  const body = <span className="carbon-btn__icon">{icon}</span>;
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

/** Carbon has no toggle button; this is the selected state of a content-switcher item on its own. */
function ToggleButton({ children, icon, isSelected, defaultSelected, onChange, isDisabled }: ToggleButtonProps) {
  return (
    <RToggleButton
      className="carbon-btn carbon-btn--toggle carbon-btn--md"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      <span className="carbon-btn__label">{children}</span>
      {icon && <span className="carbon-btn__icon">{icon}</span>}
    </RToggleButton>
  );
}

/**
 * Carbon has no FAB. This is an expressive, xl (64px) primary button: icon-only is a 64px square,
 * extended adds a body-compact-02 label with the icon at the trailing edge. Floating gets
 * Carbon's overlay shadow (0 2px 6px shadow), the one used for menus. sm/md/lg = 48/64/80.
 */
function Fab({ icon, label, 'aria-label': ariaLabel, size = 'md', onPress }: FabProps) {
  return (
    <RButton
      className={cx('carbon-btn', 'carbon-btn--primary', 'carbon-btn--fab', `carbon-btn--fab-${size}`, label ? 'carbon-btn--fab-extended' : 'carbon-btn--icon')}
      onPress={onPress}
      aria-label={ariaLabel ?? label}
    >
      {label && <span className="carbon-btn__label">{label}</span>}
      <span className="carbon-btn__icon">{icon}</span>
    </RButton>
  );
}

/** Carbon ContentSwitcher: one outlined strip, selected item inverted (layer-selected-inverse). */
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
      className={cx('carbon-switcher', isFullWidth && 'carbon-switcher--full')}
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
        <RToggleButton key={it.id} id={it.id} isDisabled={it.isDisabled} className={cx('carbon-switcher__item', !it.label && 'carbon-switcher__item--icon')}>
          {it.icon && <span className="carbon-switcher__icon">{it.icon}</span>}
          {it.label && <span>{it.label}</span>}
        </RToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
