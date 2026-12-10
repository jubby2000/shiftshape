'use client';
/**
 * Shared ActionList rendering for Menu, ContextMenu and sub-menus (Polaris ActionList inside a Popover).
 * Items with `children` become a RAC SubmenuTrigger; `separatorBefore` starts a new ActionList section
 * (a RAC Separator, drawn as the section divider). CSS: styles/overlays.css (.polaris-menu*, .polaris-kbd).
 */
import { Fragment, type ReactNode } from 'react';
import { Keyboard, Menu, MenuItem, Popover, Separator, SubmenuTrigger, Text } from 'react-aria-components';
import { Icon, type Item, type Key } from '@shiftshape/core';
import { cx } from './parts';

export function Kbd({ children }: { children: ReactNode }) {
  return <Keyboard className="polaris-kbd">{children}</Keyboard>;
}

function ItemBody({ item, withIcons, withCheck, isSelected }: { item: Item; withIcons: boolean; withCheck: boolean; isSelected: boolean }) {
  return (
    <>
      {withIcons && (
        <span className="polaris-menu__icon" aria-hidden>
          {item.icon}
        </span>
      )}
      <span className="polaris-menu__text">
        <Text slot="label" className="polaris-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="polaris-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      {withCheck && (
        <span className="polaris-menu__check" aria-hidden>
          {isSelected && <Icon name="check" size={20} />}
        </span>
      )}
      {item.children && (
        <span className="polaris-menu__sub" aria-hidden>
          <Icon name="chevronEnd" size={20} />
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
      className={cx('polaris-menu__item', item.isDestructive && 'polaris-menu__item--destructive')}
    >
      {({ isSelected }) => <ItemBody item={item} withIcons={withIcons} withCheck={withCheck} isSelected={isSelected} />}
    </MenuItem>
  );
}

export function renderMenuItems(items: Item[], onAction: ((key: Key) => void) | undefined, withCheck: boolean, isRoot = true): ReactNode {
  const withIcons = items.some((i) => i.icon);
  return items.map((item, index) => (
    <Fragment key={item.id}>
      {item.separatorBefore && index > 0 && <Separator className="polaris-menu__sep" />}
      {item.children ? (
        <SubmenuTrigger>
          {menuItem(item, withIcons, isRoot && withCheck)}
          <Popover className="polaris-popover polaris-popover--menu" offset={-4} crossOffset={-6}>
            <Menu className="polaris-menu" onAction={(k) => onAction?.(k as Key)}>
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
