'use client';
/**
 * Shared bits for the pickers and text-input groups: list items for Select / ComboBox /
 * TagField popovers, and the calendar body used by Calendar, DatePicker, DateRangePicker.
 */
import type { ReactNode } from 'react';
import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Header,
  Heading,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  Separator,
  Text,
} from 'react-aria-components';
import { Icon, type Item } from '@shiftshape/core';

export function renderItems(items: Item[]): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="brutal-pk-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="brutal-pk-section">
          <Header className="brutal-pk-head">{it.label}</Header>
          {renderItems(it.children)}
        </ListBoxSection>,
      );
    } else {
      out.push(
        <ListBoxItem
          key={it.id}
          id={it.id}
          textValue={it.label}
          isDisabled={it.isDisabled}
          className="brutal-pk-item"
        >
          {it.icon && <span className="brutal-pk-item__icon">{it.icon}</span>}
          <span className="brutal-pk-item__text">
            <Text slot="label" className="brutal-pk-item__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="brutal-pk-item__desc">
                {it.description}
              </Text>
            )}
          </span>
          <span className="brutal-pk-item__check" aria-hidden>
            <Icon name="check" size={16} />
          </span>
        </ListBoxItem>,
      );
    }
    return out;
  });
}

/** Popover + list, the hard-shadow slab every picker opens. */
export function PickList({ items, empty }: { items: Item[]; empty?: string }) {
  return (
    <Popover className="brutal-pk-pop" offset={6}>
      <ListBox
        className="brutal-pk-list"
        renderEmptyState={() => <div className="brutal-pk-empty">{empty ?? 'No matches'}</div>}
      >
        {renderItems(items)}
      </ListBox>
    </Popover>
  );
}

/** Heading row + grid. Goes inside <Calendar> or <RangeCalendar>. */
export function CalendarBody() {
  return (
    <>
      <header className="brutal-cal__head">
        <Button slot="previous" className="brutal-cal__nav" aria-label="Previous month">
          <Icon name="chevronStart" size={18} />
        </Button>
        <Heading className="brutal-cal__title" />
        <Button slot="next" className="brutal-cal__nav" aria-label="Next month">
          <Icon name="chevronEnd" size={18} />
        </Button>
      </header>
      <CalendarGrid className="brutal-cal__grid">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="brutal-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>{(date) => <CalendarCell date={date} className="brutal-cal__cell" />}</CalendarGridBody>
      </CalendarGrid>
    </>
  );
}
