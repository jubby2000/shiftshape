'use client';
/**
 * Polaris Listbox popover (Popover + Listbox + TextOption) and the DatePicker month grid.
 * Numbers: Popover.module.css, Listbox/TextOption.module.css, DatePicker.module.css.
 * Styles in styles/pickers.css (.polaris-pk-*, .polaris-cal*).
 */
import { useContext, type ReactNode } from 'react';
import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  Header,
  Heading,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  RangeCalendarStateContext,
  Separator,
  Text,
  useLocale,
} from 'react-aria-components';
import { Icon, type Item } from '@shapeshift/core';

export function renderItems(items: Item[]): ReactNode[] {
  return items.flatMap((it) => {
    const out: ReactNode[] = [];
    if (it.separatorBefore) out.push(<Separator key={`sep-${it.id}`} className="polaris-pk-sep" />);
    if (it.children) {
      out.push(
        <ListBoxSection key={it.id} className="polaris-pk-section">
          <Header className="polaris-pk-head">{it.label}</Header>
          {renderItems(it.children)}
        </ListBoxSection>,
      );
    } else {
      out.push(
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} isDisabled={it.isDisabled} className="polaris-pk-item">
          {it.icon && <span className="polaris-pk-item__icon">{it.icon}</span>}
          <span className="polaris-pk-item__text">
            <Text slot="label" className="polaris-pk-item__label">
              {it.label}
            </Text>
            {it.description && (
              <Text slot="description" className="polaris-pk-item__desc">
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

/** Popover (shadow-300 + bevel, radius 12) holding a Listbox with TextOption rows. */
export function PickList({ items, empty }: { items: Item[]; empty?: string }) {
  return (
    <Popover className="polaris-pk-pop" offset={4}>
      <ListBox className="polaris-pk-list" renderEmptyState={() => <div className="polaris-pk-empty">{empty ?? 'No results found'}</div>}>
        {renderItems(items)}
      </ListBox>
    </Popover>
  );
}

function MonthTitle({ offset }: { offset: number }) {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  const state = single ?? range;
  const { locale } = useLocale();
  if (!state) return null;
  const d = state.visibleRange.start.add({ months: offset }).toDate(state.timeZone);
  const text = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: state.timeZone }).format(d);
  return (
    <div className="polaris-cal__title" aria-hidden>
      {text}
    </div>
  );
}

/**
 * Month grid(s). Goes inside <Calendar> or <RangeCalendar>. `months` = how many are shown
 * (the parent must pass visibleDuration={{ months }}). The previous / next buttons overlay the
 * first title row, as in Polaris' DatePicker header.
 */
export function CalendarBody({ months = 1 }: { months?: number }) {
  return (
    <>
      <Heading className="polaris-cal__sr" />
      <div className="polaris-cal__nav">
        <Button slot="previous" className="polaris-button polaris-button--icon polaris-button--ghost polaris-button--md" aria-label="Show previous month">
          <span className="polaris-button__icon">
            <Icon name="chevronStart" size={20} />
          </span>
        </Button>
        <Button slot="next" className="polaris-button polaris-button--icon polaris-button--ghost polaris-button--md" aria-label="Show next month">
          <span className="polaris-button__icon">
            <Icon name="chevronEnd" size={20} />
          </span>
        </Button>
      </div>
      <div className="polaris-cal__months">
        {Array.from({ length: months }, (_, i) => (
          <div key={i} className="polaris-cal__month">
            <MonthTitle offset={i} />
            <CalendarGrid offset={{ months: i }} weekdayStyle="short" className="polaris-cal__grid">
              <CalendarGridHeader>{(day) => <CalendarHeaderCell className="polaris-cal__dow">{day.slice(0, 2)}</CalendarHeaderCell>}</CalendarGridHeader>
              <CalendarGridBody>{(date) => <CalendarCell date={date} className="polaris-cal__day" />}</CalendarGridBody>
            </CalendarGrid>
          </div>
        ))}
      </div>
    </>
  );
}
