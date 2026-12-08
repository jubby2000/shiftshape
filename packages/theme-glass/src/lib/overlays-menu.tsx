'use client';
/**
 * Menu building blocks shared by Menu and ContextMenu (and the row look of
 * CommandPalette). One DOM for both platforms; structure that differs
 * (icon leading vs trailing, shortcut shown or not) branches on usePlatform(),
 * which is safe because menus only render after a user gesture.
 *
 * SOURCES
 *  - iOS: UIMenu / context menu (HIG "Menus" and "Context menus"): 17pt rows of
 *    44pt, title leading and SF Symbol trailing, sections separated by a thick
 *    gap, destructive items in systemRed. Platter = system material, 14pt
 *    corners (iOS 13-18) and larger, glassier corners in iOS 26.
 *  - macOS: NSMenu (HIG "Menus"): 13pt text, 22pt rows, 10pt window corners,
 *    row highlight in the accent color with white text, key equivalents right
 *    aligned in secondaryLabel, submenu chevron, 1px separators.
 */
import type { ReactNode, RefObject } from 'react';
import {
  Popover as RACPopover,
  Menu as RACMenu,
  MenuItem,
  Separator,
  SubmenuTrigger,
  Keyboard,
  Text,
} from 'react-aria-components';
import type { Item, Key } from '@shapeshift/core';
import { useGlass } from './glass';
import { usePlatform } from './platform';
import { CheckGlyph, Chevron, cx } from './overlays-common';

export function MenuPopover({
  children,
  placement = 'bottom start',
  offset,
  triggerRef,
  isOpen,
  onOpenChange,
  nested,
}: {
  children: ReactNode;
  placement?: 'bottom start' | 'bottom end' | 'top start' | 'top end' | 'end top';
  offset?: number;
  triggerRef?: RefObject<Element | null>;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  nested?: boolean;
}) {
  const plat = usePlatform();
  const ios = plat === 'ios';
  const g = useGlass({ material: ios ? 'regular' : 'thick', radius: ios ? 14 : 10 });
  return (
    <RACPopover
      ref={g.ref}
      className={cx(g.className, 'glass-menu-pop', ios ? 'glass-menu-pop--ios' : 'glass-menu-pop--mac', nested && 'glass-menu-pop--sub')}
      style={g.style}
      placement={placement}
      offset={offset ?? (nested ? -6 : ios ? 8 : 4)}
      triggerRef={triggerRef}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      {children}
    </RACPopover>
  );
}

export function MenuRow({ item, ios, pad }: { item: Item; ios: boolean; pad?: boolean }) {
  return (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={cx('glass-menu__item', item.isDestructive && 'is-destructive')}
    >
      {({ isSelected, hasSubmenu, selectionMode }) => (
        <>
          {selectionMode !== 'none' && (
            <span className="glass-menu__check" aria-hidden>
              {isSelected && <CheckGlyph />}
            </span>
          )}
          {!ios && (item.icon || pad) && (
            <span className="glass-menu__icon" aria-hidden>
              {item.icon}
            </span>
          )}
          <span className="glass-menu__text">
            <Text slot="label" className="glass-menu__label">
              {item.label}
            </Text>
            {item.description && (
              <Text slot="description" className="glass-menu__desc">
                {item.description}
              </Text>
            )}
          </span>
          {!ios && item.shortcut && <Keyboard className="glass-menu__kbd">{item.shortcut}</Keyboard>}
          {ios && item.icon && (
            <span className="glass-menu__icon glass-menu__icon--trail" aria-hidden>
              {item.icon}
            </span>
          )}
          {hasSubmenu && (
            <span className="glass-menu__chevron" aria-hidden>
              <Chevron />
            </span>
          )}
        </>
      )}
    </MenuItem>
  );
}

function renderItems(items: Item[], ios: boolean, sub: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  const pad = items.some((i) => i.icon);
  items.forEach((item, i) => {
    if (item.separatorBefore && i > 0) out.push(<Separator key={`sep-${item.id}`} className="glass-menu__sep" />);
    if (item.children?.length) {
      out.push(
        <SubmenuTrigger key={item.id}>
          <MenuRow item={item} ios={ios} pad={pad} />
          <MenuPopover nested placement="end top">
            <RACMenu className="glass-menu" aria-label={item.label}>
              {renderItems(item.children, ios, true)}
            </RACMenu>
          </MenuPopover>
        </SubmenuTrigger>,
      );
    } else {
      out.push(<MenuRow key={item.id} item={item} ios={ios} pad={pad} />);
    }
  });
  void sub;
  return out;
}

export function MenuList({
  items,
  onAction,
  onClose,
  selectionMode,
  selectedKeys,
  onSelectionChange,
  'aria-label': ariaLabel,
}: {
  items: Item[];
  onAction?: (key: Key) => void;
  onClose?: () => void;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: Parameters<typeof RACMenu>[0]['onSelectionChange'];
  'aria-label'?: string;
}) {
  const ios = usePlatform() === 'ios';
  return (
    <RACMenu
      className="glass-menu"
      aria-label={ariaLabel ?? 'Menu'}
      onAction={onAction as ((key: string | number) => void) | undefined}
      onClose={onClose}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys as Iterable<string | number> | undefined}
      onSelectionChange={onSelectionChange}
    >
      {renderItems(items, ios, false)}
    </RACMenu>
  );
}
