'use client';
import { Fragment, type ReactNode } from 'react';
import { Button as RButton, Header, Keyboard, Menu, MenuItem, Popover, Separator, SubmenuTrigger, Text, type Key } from 'react-aria-components';
import type { Item } from '@shiftshape/core';
import { icons } from '../icons';

/**
 * Shared parts of the Fluent overlays group. Styles: ../styles/overlays.css.
 * Buttons reuse the .fluent-button recipe from actions.css (same data attributes as groups/actions.tsx).
 */
const Check = icons.check!;
const ChevronEnd = icons.chevronEnd!;
const Close = icons.close!;

/** Fluent Button for dialog footers, tooltip and alert actions. */
export function FButton({
  children,
  onPress,
  appearance = 'secondary',
  tone = 'accent',
  size = 'md',
  autoFocus,
}: {
  children: ReactNode;
  onPress?: () => void;
  appearance?: 'primary' | 'secondary' | 'subtle';
  tone?: 'accent' | 'critical';
  size?: 'sm' | 'md';
  autoFocus?: boolean;
}) {
  return (
    <RButton
      className="fluent-button"
      data-appearance={appearance}
      data-tone={tone}
      data-size={size}
      onPress={onPress}
      autoFocus={autoFocus}
      type="button"
    >
      <span className="fluent-button__content">
        <span className="fluent-button__label">{children}</span>
      </span>
    </RButton>
  );
}

/** Subtle icon-only dismiss button (DialogTitle action, DrawerHeader close, MessageBar dismiss, Toast dismiss). */
export function DismissButton({ onPress, label = 'Close', size = 'md', slot }: { onPress?: () => void; label?: string; size?: 'sm' | 'md'; slot?: string | null }) {
  return (
    <RButton
      className="fluent-button"
      data-appearance="subtle"
      data-tone="accent"
      data-size={size}
      data-icononly=""
      data-icon=""
      slot={slot}
      onPress={onPress}
      aria-label={label}
      type="button"
    >
      <span className="fluent-button__icon fluent-icon">
        <Close />
      </span>
    </RButton>
  );
}

/**
 * One MenuItem (react-menu useMenuItemStyles): 32px row, 8px side padding, optional 20px check slot at the start
 * (reserved on every row of a selection menu), icon, content, secondary content (shortcut) and a chevron for submenus.
 */
function MenuRow({ item, onAction, dense }: { item: Item; onAction?: (key: Key) => void; dense?: boolean }) {
  const row = (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className="fluent-menu__item"
      data-destructive={item.isDestructive || undefined}
      data-dense={dense || undefined}
      data-description={item.description ? '' : undefined}
    >
      {({ selectionMode, isSelected, hasSubmenu }) => (
        <>
          {selectionMode !== 'none' && (
            <span className="fluent-menu__check fluent-icon" data-radio={selectionMode === 'single' || undefined} aria-hidden>
              {isSelected && (selectionMode === 'single' ? <span className="fluent-menu__dot" /> : <Check />)}
            </span>
          )}
          {item.icon && (
            <span className="fluent-menu__icon fluent-icon" aria-hidden>
              {item.icon}
            </span>
          )}
          <span className="fluent-menu__content">
            <Text slot="label" className="fluent-menu__label">
              {item.label}
            </Text>
            {item.description && (
              <Text slot="description" className="fluent-menu__description">
                {item.description}
              </Text>
            )}
          </span>
          {item.shortcut && <Keyboard className="fluent-menu__secondary">{item.shortcut}</Keyboard>}
          {hasSubmenu && (
            <span className="fluent-menu__chevron fluent-icon fluent-icon--dir" aria-hidden>
              <ChevronEnd />
            </span>
          )}
        </>
      )}
    </MenuItem>
  );
  if (!item.children?.length) return row;
  return (
    <SubmenuTrigger delay={200}>
      {row}
      <Popover className="fluent-menu-popover fluent-acrylic" offset={-4} crossOffset={-4}>
        <Menu className="fluent-menu" onAction={onAction}>
          <MenuRows items={item.children} onAction={onAction} />
        </Menu>
      </Popover>
    </SubmenuTrigger>
  );
}

/** Rows plus MenuDivider (1px colorNeutralStroke2) for `separatorBefore`. */
export function MenuRows({ items, onAction, dense }: { items: Item[]; onAction?: (key: Key) => void; dense?: boolean }) {
  return (
    <>
      {items.map((item, i) => (
        <Fragment key={item.id}>
          {item.separatorBefore && i > 0 && <Separator className="fluent-menu__divider" />}
          <MenuRow item={item} onAction={onAction} dense={dense} />
        </Fragment>
      ))}
    </>
  );
}

/** MenuGroupHeader text. */
export function GroupHeader({ children }: { children: ReactNode }) {
  return <Header className="fluent-menu__group-header">{children}</Header>;
}
