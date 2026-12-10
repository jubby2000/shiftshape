'use client';
/**
 * Shared menu rendering for Menu, ContextMenu and the sub-menus inside them.
 * Items with `children` become a RAC SubmenuTrigger; `separatorBefore` becomes a RAC Separator.
 * CSS: styles/overlays.css (.brutal-menu*, .brutal-kbd).
 */
import { Fragment, type ReactNode } from 'react';
import { Keyboard, Menu, MenuItem, Popover, Separator, SubmenuTrigger, Text } from 'react-aria-components';
import { Icon, type Item, type Key } from '@shiftshape/core';
import { cx } from './parts';

export function Kbd({ children }: { children: ReactNode }) {
  return <Keyboard className="brutal-kbd">{children}</Keyboard>;
}

function ItemBody({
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
        <span className="brutal-menu__check" aria-hidden>
          {isSelected && <Icon name="check" size={16} />}
        </span>
      )}
      {withIcons && (
        <span className="brutal-menu__icon" aria-hidden>
          {item.icon}
        </span>
      )}
      <span className="brutal-menu__text">
        <Text slot="label" className="brutal-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="brutal-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      {item.children && (
        <span className="brutal-menu__sub" aria-hidden>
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
      className={cx('brutal-menu__item', item.isDestructive && 'brutal-menu__item--destructive')}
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
      {item.separatorBefore && index > 0 && <Separator className="brutal-menu__sep" />}
      {item.children ? (
        <SubmenuTrigger>
          {menuItem(item, withIcons, isRoot && withCheck)}
          <Popover className="brutal-popover brutal-popover--menu" offset={-4} crossOffset={-6}>
            <Menu className="brutal-menu" onAction={(k) => onAction?.(k as Key)}>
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
