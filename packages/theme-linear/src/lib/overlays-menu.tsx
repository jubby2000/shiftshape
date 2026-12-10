'use client';
/**
 * Shared menu rendering for Menu, ContextMenu and sub-menus. Items with `children` become a RAC
 * SubmenuTrigger; `separatorBefore` becomes a RAC Separator. CSS: styles/overlays.css (.ln-menu*, .ln-kbd).
 */
import { Fragment, type ReactNode } from 'react';
import { Keyboard, Menu, MenuItem, Popover, Separator, SubmenuTrigger, Text } from 'react-aria-components';
import { Icon, type Item, type Key } from '@shiftshape/core';
import { cx } from './parts';

/** Shortcut hint. "⌘⇧K" renders as one key cap per character, the way Linear draws them. */
export function Kbd({ children }: { children: ReactNode }) {
  // "⌘⇧K" -> ⌘ ⇧ K; "G H" (a sequence) -> G H. Anything else is one cap.
  const caps =
    typeof children !== 'string'
      ? null
      : /^[⌘⇧⌥⌃⌫↵⎋]+[^\s]?$|^[^\s]$/u.test(children)
        ? [...children]
        : /^[^\s]{1,2}( [^\s]{1,2})+$/u.test(children)
          ? children.split(' ')
          : null;
  return (
    <Keyboard className="ln-kbd">
      {caps ? caps.map((c, i) => <kbd key={i}>{c}</kbd>) : <kbd>{children}</kbd>}
    </Keyboard>
  );
}

function ItemBody({ item, withIcons, withCheck, isSelected }: { item: Item; withIcons: boolean; withCheck: boolean; isSelected: boolean }) {
  return (
    <>
      {withCheck && (
        <span className="ln-menu__check" aria-hidden>
          {isSelected && <Icon name="check" size={14} />}
        </span>
      )}
      {withIcons && (
        <span className="ln-menu__icon" aria-hidden>
          {item.icon}
        </span>
      )}
      <span className="ln-menu__text">
        <Text slot="label" className="ln-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="ln-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      {item.children && (
        <span className="ln-menu__sub ln-icon--dir" aria-hidden>
          <Icon name="chevronEnd" size={14} />
        </span>
      )}
    </>
  );
}

function menuItem(item: Item, withIcons: boolean, withCheck: boolean) {
  return (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={cx('ln-menu__item', item.isDestructive && 'ln-menu__item--destructive')}
    >
      {({ isSelected }) => <ItemBody item={item} withIcons={withIcons} withCheck={withCheck} isSelected={isSelected} />}
    </MenuItem>
  );
}

export function renderMenuItems(items: Item[], onAction: ((key: Key) => void) | undefined, withCheck: boolean, isRoot = true): ReactNode {
  const withIcons = items.some((i) => i.icon);
  return items.map((item, index) => (
    <Fragment key={item.id}>
      {item.separatorBefore && index > 0 && <Separator className="ln-menu__sep" />}
      {item.children ? (
        <SubmenuTrigger>
          {menuItem(item, withIcons, isRoot && withCheck)}
          <Popover className="ln-popover ln-popover--menu" offset={-4} crossOffset={-4}>
            <Menu className="ln-menu" onAction={(k) => onAction?.(k as Key)}>
              {renderMenuItems(item.children, onAction, false, false)}
            </Menu>
          </Popover>
        </SubmenuTrigger>
      ) : (
        menuItem(item, withIcons, isRoot && withCheck)
      )}
    </Fragment>
  ));
}
