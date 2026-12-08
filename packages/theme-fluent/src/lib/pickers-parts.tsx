'use client';
/**
 * Shared bits for the pickers and text-input groups: the Listbox popup for Select / ComboBox / TagField /
 * TimeField (v9 Listbox + Option + OptionGroup) and the calendar body shared by Calendar, DatePicker and
 * DateRangePicker (v9 Calendar: month label left, up/down chevrons right, 7x28px day grid).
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

const Check = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className="fluent-opt__check">
    <path d="M13.86 3.66a.5.5 0 0 1-.02.7l-7.93 7.48a.6.6 0 0 1-.84-.02L2.4 9.1a.5.5 0 1 1 .72-.7l2.4 2.44 7.65-7.2a.5.5 0 0 1 .7.02z" fill="currentColor" />
  </svg>
);

export function renderItems(items: Item[]): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="fluent-opt-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="fluent-optgroup">
          <Header className="fluent-optgroup__label">{it.label}</Header>
          {renderItems(it.children)}
        </ListBoxSection>,
      );
    } else {
      out.push(
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} isDisabled={it.isDisabled} className="fluent-opt" data-destructive={it.isDestructive || undefined}>
          <Check />
          {it.icon && <span className="fluent-opt__icon fluent-icon">{it.icon}</span>}
          <span className="fluent-opt__text">
            <Text slot="label" className="fluent-opt__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="fluent-opt__desc">
                {it.description}
              </Text>
            )}
          </span>
        </ListBoxItem>,
      );
    }
    return out;
  });
}

/** Popover + Listbox: the surface every dropdown opens. */
export function PickList({ items, empty, children }: { items?: Item[]; empty?: string; children?: ReactNode }) {
  return (
    <Popover className="fluent-pop" offset={2} placement="bottom start">
      <ListBox className="fluent-listbox" renderEmptyState={() => <div className="fluent-listbox__empty">{empty ?? 'No matches'}</div>}>
        {children ?? renderItems(items ?? [])}
      </ListBox>
    </Popover>
  );
}

/** Heading row + grid. Goes inside <Calendar> or <RangeCalendar>. */
export function CalendarBody() {
  return (
    <>
      <header className="fluent-cal__head">
        <Heading className="fluent-cal__title" />
        <Button slot="previous" className="fluent-cal__nav fluent-icon" aria-label="Previous month">
          <Icon name="chevronUp" size={12} />
        </Button>
        <Button slot="next" className="fluent-cal__nav fluent-icon" aria-label="Next month">
          <Icon name="chevronDown" size={12} />
        </Button>
      </header>
      <CalendarGrid className="fluent-cal__grid">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="fluent-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell date={date} className="fluent-cal__cell">
              {({ formattedDate }) => <span className="fluent-cal__num" data-today={isToday(date) || undefined}>{formattedDate}</span>}
            </CalendarCell>
          )}
        </CalendarGridBody>
      </CalendarGrid>
    </>
  );
}

// shortcut: compares against the Gregorian local date; other calendar systems never mark "today".
function isToday(d: { calendar: { identifier: string }; year: number; month: number; day: number }) {
  if (d.calendar.identifier !== 'gregory') return false;
  const n = new Date();
  return d.year === n.getFullYear() && d.month === n.getMonth() + 1 && d.day === n.getDate();
}
