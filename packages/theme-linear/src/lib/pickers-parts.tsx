'use client';
/**
 * Shared bits for Linear's pickers and text-input groups: option lists for Select / ComboBox /
 * TagField popovers, the calendar body, and the label colour palette. CSS: styles/pickers.css.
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

/**
 * Linear's default label colours [estimate: read from the label picker in app screenshots and the
 * `labelColors` list in Linear's public GraphQL docs examples]. Used for label dots and chips.
 */
export const LABEL_COLORS = ['#eb5757', '#f2994a', '#f2c94c', '#4cb782', '#26b5ce', '#5e6ad2', '#bb87fc', '#95a2b3'];

/** Stable colour for a tag text, so the same label always gets the same dot. */
export function labelColor(text: string): string {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return LABEL_COLORS[h % LABEL_COLORS.length];
}

export function Dot({ color }: { color: string }) {
  return <span className="ln-dot" style={{ background: color }} aria-hidden />;
}

export function renderItems(items: Item[], dots = false): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="ln-pk-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="ln-pk-section">
          <Header className="ln-pk-head">{it.label}</Header>
          {renderItems(it.children, dots)}
        </ListBoxSection>,
      );
    } else {
      out.push(
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} isDisabled={it.isDisabled} className="ln-pk-item">
          {dots ? <Dot color={labelColor(it.label)} /> : it.icon && <span className="ln-pk-item__icon">{it.icon}</span>}
          <span className="ln-pk-item__text">
            <Text slot="label" className="ln-pk-item__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="ln-pk-item__desc">
                {it.description}
              </Text>
            )}
          </span>
          <span className="ln-pk-item__check" aria-hidden>
            <Icon name="check" size={16} />
          </span>
        </ListBoxItem>,
      );
    }
    return out;
  });
}

/** The floating panel every list picker opens: popover + listbox. */
export function PickList({ items, empty, dots }: { items: Item[]; empty?: string; dots?: boolean }) {
  return (
    <Popover className="ln-pk-pop" offset={4}>
      <ListBox className="ln-pk-list" renderEmptyState={() => <div className="ln-pk-empty">{empty ?? 'No results'}</div>}>
        {renderItems(items, dots)}
      </ListBox>
    </Popover>
  );
}

/** Heading row + grid. Goes inside <Calendar> or <RangeCalendar>. */
export function CalendarBody() {
  return (
    <>
      <header className="ln-cal__head">
        <Heading className="ln-cal__title" />
        <Button slot="previous" className="ln-focusable ln-cal__nav" aria-label="Previous month">
          <Icon name="chevronStart" size={16} />
        </Button>
        <Button slot="next" className="ln-focusable ln-cal__nav" aria-label="Next month">
          <Icon name="chevronEnd" size={16} />
        </Button>
      </header>
      <CalendarGrid className="ln-cal__grid">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="ln-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>{(date) => <CalendarCell date={date} className="ln-focusable ln-cal__cell" />}</CalendarGridBody>
      </CalendarGrid>
    </>
  );
}
