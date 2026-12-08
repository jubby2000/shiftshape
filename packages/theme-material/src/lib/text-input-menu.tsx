'use client';
import type { ReactNode, RefObject } from 'react';
import { Header, ListBox, ListBoxItem, ListBoxSection, Popover, Separator, Text } from 'react-aria-components';
import type { Item } from '@shapeshift/core';
import { Ripple } from './ripple';

/**
 * M3 menu surface used by the exposed dropdown menu (Select), ComboBox and TagField suggestions.
 * Source: material-web `_md-comp-menu.scss`: container surface-container, shape corner-extra-small
 * (4dp), elevation level2, list item height 48dp, divider surface-variant; item label body-large
 * with the selected option on secondary-container (exposed dropdown menu).
 * Aligned under the whole field container (triggerRef) and as wide as it.
 */

function ItemNode({ item }: { item: Item }) {
  return (
    <ListBoxItem id={item.id} textValue={item.label} isDisabled={item.isDisabled} className="material-fmenu__item md-stateful" data-two-line={item.description ? '' : undefined}>
      <Ripple />
      {item.icon && <span className="material-fmenu__icon" aria-hidden>{item.icon}</span>}
      <span className="material-fmenu__text">
        <Text slot="label" className="material-fmenu__label">{item.label}</Text>
        {item.description && <Text slot="description" className="material-fmenu__desc">{item.description}</Text>}
      </span>
    </ListBoxItem>
  );
}

export function itemNodes(items: Item[]): ReactNode[] {
  return items.flatMap((item) => {
    const out: ReactNode[] = [];
    if (item.separatorBefore) out.push(<Separator key={`${item.id}-sep`} className="material-fmenu__divider" />);
    if (item.children?.length) {
      out.push(
        <ListBoxSection key={item.id} className="material-fmenu__section">
          <Header className="material-fmenu__header">{item.label}</Header>
          {item.children.map((c) => (
            <ItemNode key={c.id} item={c} />
          ))}
        </ListBoxSection>,
      );
    } else {
      out.push(<ItemNode key={item.id} item={item} />);
    }
    return out;
  });
}

export function FieldMenu({
  items,
  triggerRef,
  placement = 'bottom start',
  offset = 0,
  emptyText = 'No results',
}: {
  items: Item[];
  triggerRef?: RefObject<HTMLElement | null>;
  placement?: 'bottom start' | 'bottom end';
  offset?: number;
  emptyText?: string;
}) {
  return (
    // RAC measures --trigger-width from the input (ComboBox) or button (Select); the M3 menu matches the whole field container.
    <Popover
      className="material-fmenu"
      triggerRef={triggerRef}
      placement={placement}
      offset={offset}
      // Set from a ref: ComboBox's context style replaces a style prop.
      ref={(el: HTMLElement | null) => {
        const w = triggerRef?.current?.offsetWidth;
        if (el && w) el.style.setProperty('--md-field-width', `${w}px`);
      }}
    >
      <ListBox className="material-fmenu__list" renderEmptyState={() => <div className="material-fmenu__empty">{emptyText}</div>}>
        {itemNodes(items)}
      </ListBox>
    </Popover>
  );
}
