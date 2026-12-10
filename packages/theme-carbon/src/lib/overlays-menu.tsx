'use client';
/**
 * Shared menu rendering for Menu, ContextMenu, CommandPalette and sub-menus (Carbon Menu / MenuItem).
 * Items with `children` become a RAC SubmenuTrigger; `separatorBefore` becomes a RAC Separator.
 * CSS: styles/overlays.css (.carbon-menu*, .carbon-kbd).
 */
import { Fragment, type ReactNode } from 'react';
import { Keyboard, Menu, MenuItem, Popover, Separator, SubmenuTrigger, Text } from 'react-aria-components';
import { Icon, type Item, type Key } from '@shiftshape/core';
import { cx } from './parts';

export function Kbd({ children }: { children: ReactNode }) {
  return <Keyboard className="carbon-kbd">{children}</Keyboard>;
}

export function ItemBody({
  item,
  withIcons,
  withCheck,
  isSelected,
}: {
  item: Item;
  withIcons: boolean;
  withCheck: boolean;
  isSelected: boolean;
}) {
  return (
    <>
      {withCheck && (
        <span className="carbon-menu__check" aria-hidden>
          {isSelected && <Icon name="check" size={16} />}
        </span>
      )}
      {withIcons && (
        <span className="carbon-menu__icon" aria-hidden>
          {item.icon}
        </span>
      )}
      <span className="carbon-menu__text">
        <Text slot="label" className="carbon-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="carbon-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <span className="carbon-menu__shortcut">{item.shortcut}</span>}
      {item.children && (
        <span className="carbon-menu__sub" aria-hidden>
          <Icon name="chevronEnd" size={16} />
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
      className={cx('carbon-menu__item', item.isDestructive && 'carbon-menu__item--danger')}
    >
      {({ isSelected }) => <ItemBody item={item} withIcons={withIcons} withCheck={withCheck} isSelected={isSelected} />}
    </MenuItem>
  );
}

export function renderMenuItems(
  items: Item[],
  onAction: ((key: Key) => void) | undefined,
  withCheck: boolean,
  isRoot = true,
): ReactNode {
  const withIcons = items.some((i) => i.icon);
  return items.map((item, index) => (
    <Fragment key={item.id}>
      {item.separatorBefore && index > 0 && <Separator className="carbon-menu__sep" />}
      {item.children ? (
        <SubmenuTrigger>
          {menuItem(item, withIcons, isRoot && withCheck)}
          <Popover className="carbon-menu-popover" offset={0} crossOffset={-4}>
            <Menu className="carbon-menu" onAction={(k) => onAction?.(k as Key)}>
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
