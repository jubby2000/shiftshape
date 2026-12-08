'use client';
/**
 * Shared bits for the pickers and text-input groups: list items for Select / ComboBox / TagField
 * popovers (Geist menu material), and the calendar body used by Calendar, DatePicker, DateRangePicker.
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
import { Icon, type Item } from '@shapeshift/core';

export function renderItems(items: Item[]): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="geist-pk-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="geist-pk-section">
          <Header className="geist-pk-head">{it.label}</Header>
          {renderItems(it.children)}
        </ListBoxSection>,
      );
    } else {
      out.push(
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} isDisabled={it.isDisabled} className="geist-pk-item">
          {it.icon && <span className="geist-pk-item__icon">{it.icon}</span>}
          <span className="geist-pk-item__text">
            <Text slot="label" className="geist-pk-item__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="geist-pk-item__desc">
                {it.description}
              </Text>
            )}
          </span>
          <span className="geist-pk-item__check" aria-hidden>
            <Icon name="check" size={16} />
          </span>
        </ListBoxItem>,
      );
    }
    return out;
  });
}

/** Popover + list: Geist's menu material (12px radius, --ds-shadow-menu). */
export function PickList({ items, empty }: { items: Item[]; empty?: string }) {
  return (
    <Popover className="geist-pk-pop" offset={4}>
      <ListBox className="geist-pk-list" renderEmptyState={() => <div className="geist-pk-empty">{empty ?? 'No results found.'}</div>}>
        {renderItems(items)}
      </ListBox>
    </Popover>
  );
}

/** Heading row + grid. Goes inside <Calendar> or <RangeCalendar>. */
export function CalendarBody() {
  return (
    <>
      <header className="geist-cal__head">
        <Heading className="geist-cal__title" />
        <div className="geist-cal__navs">
          <Button slot="previous" className="geist-cal__nav" aria-label="Previous month">
            <Icon name="chevronStart" size={16} />
          </Button>
          <Button slot="next" className="geist-cal__nav" aria-label="Next month">
            <Icon name="chevronEnd" size={16} />
          </Button>
        </div>
      </header>
      <CalendarGrid className="geist-cal__grid">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="geist-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>{(date) => (
            <CalendarCell date={date} className="geist-cal__cell">
              {({ formattedDate, isToday }) => (
                <>
                  <span>{formattedDate}</span>
                  {isToday && <i className="geist-cal__today" aria-hidden />}
                </>
              )}
            </CalendarCell>
          )}</CalendarGridBody>
      </CalendarGrid>
    </>
  );
}
