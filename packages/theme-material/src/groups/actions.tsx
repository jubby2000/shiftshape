'use client';
import {
  Button as RACButton,
  Link as RACLink,
  ToggleButton as RACToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import type { ThemeComponents } from '@shiftshape/core';
import { Ripple } from '../lib/ripple';
import { LoadingIndicator } from '../lib/loading-indicator';
import { CheckIcon } from '../icons';

// Material 3 Expressive: Button, IconButton, ToggleButton, Fab, SegmentedControl.
// Styles for this group live in ../styles/actions.css.
//
// Size mapping (contract sm/md/lg -> M3 Expressive button sizes, Compose Button*Tokens.kt):
//   sm = XS (32dp), md = S (40dp, the M3E default), lg = M (56dp).

const BUTTON_SIZE = { sm: 'xs', md: 's', lg: 'm' } as const;
const ICON_PX = { xs: 20, s: 20, m: 24 } as const;

const Button: ThemeComponents['Button'] = ({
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
}) => {
  // Passed to the real element: disclosure state, description and the ref (React 19 ref prop).
  const pass = { 'aria-expanded': ariaExpanded, 'aria-controls': ariaControls, 'aria-describedby': ariaDescribedby, ref } as object;
  const s = BUTTON_SIZE[size];
  const cls = [
    'material-button md-stateful',
    `material-button--${variant}`,
    `material-button--${s}`,
    tone === 'critical' && 'material-button--critical',
    isFullWidth && 'material-button--full',
    iconStart && 'material-button--icon-start',
    iconEnd && 'material-button--icon-end',
  ]
    .filter(Boolean)
    .join(' ');
  const inner = (
    <>
      <Ripple />
      {iconStart && <span className="material-button__icon" aria-hidden>{iconStart}</span>}
      <span className="material-button__label">{children}</span>
      {iconEnd && <span className="material-button__icon" aria-hidden>{iconEnd}</span>}
    </>
  );
  if (href) {
    return (
      <RACLink className={cls} href={href} target={target} rel={rel} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel} {...pass} data-ss-link-button="">
        {inner}
      </RACLink>
    );
  }
  return (
    <RACButton className={cls} isDisabled={isDisabled} isPending={isPending} type={type} onPress={onPress} aria-label={ariaLabel} {...pass}>
      {inner}
      {isPending && (
        <span className="material-button__spinner">
          <LoadingIndicator size={ICON_PX[s] + 4} />
        </span>
      )}
    </RACButton>
  );
};

const ICON_BUTTON_SIZE = { sm: 'xs', md: 's', lg: 'm' } as const;

const IconButton: ThemeComponents['IconButton'] = ({
  icon,
  variant = 'ghost',
  size = 'md',
  isDisabled,
  isSelected,
  onChange,
  onPress,
  'aria-label': ariaLabel,
}) => {
  const s = ICON_BUTTON_SIZE[size];
  const cls = `material-icon-button md-stateful material-icon-button--${variant} material-icon-button--${s}`;
  const inner = (
    <>
      <Ripple />
      <span className="material-icon-button__icon" aria-hidden>{icon}</span>
    </>
  );
  // A toggle icon button when the app controls or observes selection.
  if (isSelected !== undefined || onChange) {
    return (
      <RACToggleButton className={cls} isSelected={isSelected} onChange={onChange} onPress={onPress} isDisabled={isDisabled} aria-label={ariaLabel}>
        {inner}
      </RACToggleButton>
    );
  }
  return (
    <RACButton className={cls} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel}>
      {inner}
    </RACButton>
  );
};

const ToggleButton: ThemeComponents['ToggleButton'] = ({ children, icon, isSelected, defaultSelected, onChange, isDisabled }) => (
  <RACToggleButton
    className="material-toggle-button md-stateful"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    onChange={onChange}
    isDisabled={isDisabled}
  >
    <Ripple />
    {icon && <span className="material-toggle-button__icon" aria-hidden>{icon}</span>}
    <span className="material-toggle-button__label">{children}</span>
  </RACToggleButton>
);

const Fab: ThemeComponents['Fab'] = ({ icon, label, 'aria-label': ariaLabel, size, onPress }) => {
  // Extended FABs default to the smallest extended size (56dp); plain FABs to the regular 56dp.
  const s = size ?? (label ? 'sm' : 'md');
  const cls = `material-fab md-stateful material-fab--${s}${label ? ' material-fab--extended' : ''}`;
  return (
    <RACButton className={cls} onPress={onPress} aria-label={ariaLabel ?? (label ? undefined : 'Action')}>
      <Ripple />
      <span className="material-fab__icon" aria-hidden>{icon}</span>
      {label && <span className="material-fab__label">{label}</span>}
    </RACButton>
  );
};

const SegmentedControl: ThemeComponents['SegmentedControl'] = ({
  'aria-label': ariaLabel,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  isFullWidth,
}) => (
  <ToggleButtonGroup
    aria-label={ariaLabel}
    className={`material-segmented${isFullWidth ? ' material-segmented--full' : ''}`}
    selectionMode="single"
    disallowEmptySelection
    selectedKeys={selectedKey !== undefined ? [selectedKey] : undefined}
    defaultSelectedKeys={defaultSelectedKey !== undefined ? [defaultSelectedKey] : undefined}
    onSelectionChange={(keys) => {
      const k = [...keys][0];
      if (k !== undefined && onSelectionChange) onSelectionChange(k as string | number);
    }}
  >
    {items.map((item) => (
      <RACToggleButton key={item.id} id={item.id} isDisabled={item.isDisabled} className="material-segmented__item md-stateful">
        <Ripple />
        {/* The check slot grows in when selected (M3 segmented button: check replaces the leading icon). */}
        <span className="material-segmented__check" aria-hidden>
          <CheckIcon size={18} />
        </span>
        {item.icon && <span className="material-segmented__icon" aria-hidden>{item.icon}</span>}
        {item.label && <span className="material-segmented__label">{item.label}</span>}
      </RACToggleButton>
    ))}
  </ToggleButtonGroup>
);

export const actions = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
