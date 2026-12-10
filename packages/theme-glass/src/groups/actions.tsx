'use client';
import { useState } from 'react';
import {
  Button as RACButton,
  Link as RACLink,
  ToggleButton as RACToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import { useThemeOptions, type ThemeComponents } from '@shiftshape/core';
import { useGlass } from '../lib/glass';

// Apple: Button, IconButton, ToggleButton, Fab, SegmentedControl.
// Styles for this group live in ../styles/actions.css.
//
// Variant mapping (contract -> Apple):
//   iOS   primary = filled (borderedProminent), secondary = tinted, outline = bordered (stroke),
//         ghost = plain, elevated = gray.
//   macOS primary = default push button (accent), secondary = standard push button (white bezel),
//         outline = clear bezel with hairline, ghost = plain/borderless, elevated = push button + lift.
// Metrics come from tokens.css (--gl-h-*, --gl-px-*, --gl-fs-ctl-*) and follow data-ss-platform.
// Sources: HIG "Buttons" (button styles, 44pt hit target), AppKit NSButton regular 22pt / 13pt label.

/**
 * Pending indicator: UIActivityIndicatorView .medium (iOS 13+): 8 rounded spokes, the
 * leading one opaque and each trailing spoke 0.1 dimmer (down to 0.3), rotated in 8
 * discrete 45 degree steps per second (steps(8) in actions.css). Drawn on a 20 x 20 grid
 * like the 20pt original; sized by the button (.glass-button__spinner) and colored by it.
 */
function PendingSpinner() {
  return (
    <svg className="glass-spinner8" viewBox="0 0 20 20" aria-hidden focusable="false">
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x="8.6"
          y="1"
          width="2.8"
          height="5.8"
          rx="1.4"
          fill="currentColor"
          opacity={1 - ((8 - i) % 8) * 0.1}
          transform={`rotate(${i * 45} 10 10)`}
        />
      ))}
    </svg>
  );
}

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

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
  const cls = cx(
    'glass-button gl-squircle',
    `glass-button--${variant}`,
    `glass-button--${size}`,
    tone === 'critical' && 'glass-button--critical',
    isFullWidth && 'glass-button--full',
  );
  const inner = (
    <>
      {iconStart && <span className="glass-button__icon" aria-hidden>{iconStart}</span>}
      <span className="glass-button__label">{children}</span>
      {iconEnd && <span className="glass-button__icon" aria-hidden>{iconEnd}</span>}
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
        <span className="glass-button__spinner" aria-hidden>
          <PendingSpinner />
        </span>
      )}
    </RACButton>
  );
};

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
  const cls = cx('glass-icon-button gl-squircle', `glass-icon-button--${variant}`, `glass-icon-button--${size}`);
  const inner = <span className="glass-icon-button__icon" aria-hidden>{icon}</span>;
  if (isSelected !== undefined || onChange) {
    return (
      <RACToggleButton className={cls} isSelected={isSelected} onChange={onChange} isDisabled={isDisabled} onPress={onPress} aria-label={ariaLabel}>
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
    className="glass-toggle gl-squircle"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    onChange={onChange}
    isDisabled={isDisabled}
  >
    {icon && <span className="glass-button__icon" aria-hidden>{icon}</span>}
    <span className="glass-button__label">{children}</span>
  </RACToggleButton>
);

// Fab: on iOS 26 the prominent round button is accent-tinted Liquid Glass; on the
// frosted material (and macOS) it is a plain round accent button with a soft shadow.
const Fab: ThemeComponents['Fab'] = ({ icon, label, size = 'md', onPress, 'aria-label': ariaLabel }) => {
  const g = useGlass({ material: 'regular', radius: 'capsule' });
  return (
    <RACButton
      ref={g.ref}
      className={cx(g.className, 'glass-fab', `glass-fab--${size}`, label && 'glass-fab--extended')}
      style={g.style}
      onPress={onPress}
      aria-label={ariaLabel ?? (label ? undefined : 'Action')}
    >
      <span className="glass-fab__icon" aria-hidden>{icon}</span>
      {label && <span className="glass-fab__label">{label}</span>}
    </RACButton>
  );
};

// SegmentedControl: UISegmentedControl (iOS) / NSSegmentedControl selectOne (macOS).
// A single thumb slides under the labels with the control spring; the selected
// index is mirrored into --i so the move is a CSS transition, not per-item styling.
const SegmentedControl: ThemeComponents['SegmentedControl'] = ({
  'aria-label': ariaLabel,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  isFullWidth,
}) => {
  const [inner, setInner] = useState(defaultSelectedKey);
  const sel = selectedKey ?? inner;
  const idx = items.findIndex((i) => i.id === sel);
  const { glass } = useThemeOptions();
  const g = useGlass({ material: 'thin', radius: 'capsule' });
  const liquid = glass === 'liquid';
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={idx >= 0 ? [sel as string | number] : []}
      onSelectionChange={(keys) => {
        const k = [...keys][0];
        if (k === undefined) return;
        setInner(k as string | number);
        onSelectionChange?.(k as string | number);
      }}
      className={cx('glass-seg gl-squircle', isFullWidth && 'glass-seg--full')}
      style={{ '--n': items.length, '--i': Math.max(idx, 0) } as React.CSSProperties}
    >
      {idx >= 0 && (
        <span
          aria-hidden
          ref={liquid ? g.ref : undefined}
          className={cx('glass-seg__thumb gl-squircle', liquid && g.className)}
          style={liquid ? g.style : undefined}
        />
      )}
      {items.map((item) => (
        <ToggleButton_ key={item.id} item={item} />
      ))}
    </ToggleButtonGroup>
  );
};

function ToggleButton_({ item }: { item: { id: string | number; label?: string; icon?: React.ReactNode; isDisabled?: boolean } }) {
  return (
    <RACToggleButton id={item.id} isDisabled={item.isDisabled} className="glass-seg__item">
      {item.icon && <span className="glass-seg__icon" aria-hidden>{item.icon}</span>}
      {item.label && <span className="glass-seg__label">{item.label}</span>}
    </RACToggleButton>
  );
}

export const actions: Partial<ThemeComponents> = { Button, IconButton, ToggleButton, Fab, SegmentedControl };
