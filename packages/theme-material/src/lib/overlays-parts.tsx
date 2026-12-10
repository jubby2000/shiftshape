'use client';
import { Fragment, type ReactNode } from 'react';
import {
  Button as RACButton,
  Keyboard,
  Menu,
  MenuItem,
  Popover,
  Separator,
  SubmenuTrigger,
  Text,
  type Key,
} from 'react-aria-components';
import type { Item } from '@shiftshape/core';
import { Ripple } from './ripple';
import { CheckIcon, ChevronEndIcon, CloseIcon } from '../icons';

/**
 * Shared parts of the Material overlays group (dialog, sheet, menu, search view).
 * Styles: ../styles/overlays.css.
 */

/** M3 text button (dialog actions, rich tooltip action, full-screen dialog "Save"). Compose TextButton / md-text-button. */
export function TextButton({
  children,
  onPress,
  tone = 'accent',
  autoFocus,
}: {
  children: ReactNode;
  onPress?: () => void;
  tone?: 'accent' | 'critical';
  autoFocus?: boolean;
}) {
  return (
    <RACButton
      className={`material-text-button md-stateful${tone === 'critical' ? ' material-text-button--critical' : ''}`}
      onPress={onPress}
      autoFocus={autoFocus}
    >
      <Ripple />
      <span className="material-text-button__label">{children}</span>
    </RACButton>
  );
}

/** 40dp round icon button with the close glyph (sheet header, full-screen dialog). */
export function CloseButton({ onPress, label = 'Close' }: { onPress: () => void; label?: string }) {
  return (
    <RACButton className="material-overlay-close md-stateful" onPress={onPress} aria-label={label}>
      <Ripple centered />
      <CloseIcon size={24} />
    </RACButton>
  );
}

/**
 * One menu row. Leading slot: check (selection menus) or the item icon; label + optional
 * supporting text; trailing shortcut text or submenu chevron.
 * Sizes: Compose SegmentedMenuTokens (Expressive) / md-menu-item (baseline), see overlays.css.
 */
function MenuRow({ item, onAction }: { item: Item; onAction?: (key: Key) => void }) {
  const hasChildren = !!item.children?.length;
  const row = (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={`material-menu__item md-stateful${item.isDestructive ? ' material-menu__item--destructive' : ''}`}
    >
      {({ selectionMode, isSelected, hasSubmenu }) => (
        <>
          <Ripple />
          {selectionMode !== 'none' && (
            <span className="material-menu__lead material-menu__check" aria-hidden>
              {isSelected && <CheckIcon size={20} />}
            </span>
          )}
          {item.icon && (
            <span className="material-menu__lead" aria-hidden>
              {item.icon}
            </span>
          )}
          <span className="material-menu__text">
            <Text slot="label" className="material-menu__label">{item.label}</Text>
            {item.description && (
              <Text slot="description" className="material-menu__description">{item.description}</Text>
            )}
          </span>
          {item.shortcut && <Keyboard className="material-menu__shortcut">{item.shortcut}</Keyboard>}
          {hasSubmenu && <ChevronEndIcon size={20} />}
        </>
      )}
    </MenuItem>
  );
  if (!hasChildren) return row;
  return (
    <SubmenuTrigger>
      {row}
      <Popover className="material-menu-popover" offset={-8} crossOffset={-4}>
        <Menu className="material-menu" onAction={onAction}>
          <MenuRows items={item.children!} onAction={onAction} />
        </Menu>
      </Popover>
    </SubmenuTrigger>
  );
}

export function MenuRows({ items, onAction }: { items: Item[]; onAction?: (key: Key) => void }) {
  return (
    <>
      {items.map((item, i) => (
        <Fragment key={item.id}>
          {item.separatorBefore && i > 0 && <Separator className="material-menu__divider" />}
          <MenuRow item={item} onAction={onAction} />
        </Fragment>
      ))}
    </>
  );
}
