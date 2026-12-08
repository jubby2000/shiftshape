'use client';
/**
 * Shared pieces of the Carbon pickers and the TagField suggestion list.
 *
 *  - renderItems / PickList  Carbon list-box menu (packages/styles/scss/components/list-box):
 *                            40px rows, layer background, 0 2px 6px shadow, 220px (5.5 rows) max height,
 *                            inset 1px dividers, selected = layer-selected + check at the end.
 *                            `checked` switches the rows to the multi-select form (leading checkbox).
 *  - CalendarBody            flatpickr as Carbon themes it (components/date-picker/_flatpickr.scss):
 *                            40px header, 40px weekday row, 40x40 days, 288px wide.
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
import { cx } from './parts';

export function renderItems(items: Item[], checked?: string[]): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="carbon-pk-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="carbon-pk-section">
          <Header className="carbon-pk-head">{it.label}</Header>
          {renderItems(it.children, checked)}
        </ListBoxSection>,
      );
    } else {
      const on = checked?.includes(it.label);
      out.push(
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} isDisabled={it.isDisabled} className={cx('carbon-pk-item', on && 'carbon-pk-item--on')}>
          {checked && (
            <span className="carbon-pk-item__box" aria-hidden>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path d="M3.7 8.2l2.8 2.8 5.8-5.8" />
              </svg>
            </span>
          )}
          {it.icon && <span className="carbon-pk-item__icon">{it.icon}</span>}
          <span className="carbon-pk-item__text">
            <Text slot="label" className="carbon-pk-item__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="carbon-pk-item__desc">
                {it.description}
              </Text>
            )}
          </span>
          {!checked && (
            <span className="carbon-pk-item__check" aria-hidden>
              <Icon name="check" size={16} />
            </span>
          )}
        </ListBoxItem>,
      );
    }
    return out;
  });
}

/** Popover + list. The layer attribute sits on the list so the portaled menu reads the field's layer tokens. */
export function PickList({ items, empty, checked, layer }: { items: Item[]; empty?: string; checked?: string[]; layer?: 1 | 2 }) {
  return (
    <Popover className="carbon-pk-pop" offset={0} placement="bottom start">
      <ListBox
        className="carbon-pk-list"
        data-cds-layer={layer}
        data-multi={checked ? '' : undefined}
        renderEmptyState={() => <div className="carbon-pk-empty">{empty ?? 'No matches'}</div>}
      >
        {renderItems(items, checked)}
      </ListBox>
    </Popover>
  );
}

/** shortcut: compares against the Gregorian calendar date; other calendars never show the today marker. */
function isToday(d: { calendar: { identifier: string }; year: number; month: number; day: number }) {
  const n = new Date();
  return d.calendar.identifier === 'gregory' && d.year === n.getFullYear() && d.month === n.getMonth() + 1 && d.day === n.getDate();
}

/** Header row + weekday row + day grid. Goes inside <Calendar> or <RangeCalendar>. */
export function CalendarBody() {
  return (
    <>
      <header className="carbon-cal__head">
        <Button slot="previous" className="carbon-cal__nav" aria-label="Previous month">
          <Icon name="chevronStart" size={16} />
        </Button>
        <Heading className="carbon-cal__title" />
        <Button slot="next" className="carbon-cal__nav" aria-label="Next month">
          <Icon name="chevronEnd" size={16} />
        </Button>
      </header>
      <CalendarGrid className="carbon-cal__grid">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="carbon-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>{(date) => <CalendarCell date={date} className="carbon-cal__cell" data-today={isToday(date) || undefined} />}</CalendarGridBody>
      </CalendarGrid>
    </>
  );
}
