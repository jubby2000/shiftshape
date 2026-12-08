'use client';
/**
 * Shared parts for the Apple pickers group (Select, ComboBox, DatePicker, DateRangePicker,
 * Calendar, TimeField): item rendering for list popovers, the date-segment stepper, the
 * calendar body. Styles: styles/pickers.css (.glass-lb*, .glass-cal*, .glass-dp*).
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  Button,
  Calendar as RACCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Collection,
  DateInput,
  DateSegment,
  Header,
  Heading,
  ListBoxItem,
  ListBoxSection,
  RangeCalendar as RACRangeCalendar,
  Text,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import type { Item } from '@shapeshift/core';
import { cx, GlyphCheck, GlyphChevronLeft, GlyphChevronRight, GlyphDown, GlyphUp } from './text-input-parts';

/* ------------------------------------------------------------ list items */
/** One selectable row: state column (check), optional icon, label + description. */
export function renderLeaf(item: Item): ReactNode {
  return (
    <ListBoxItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={cx('glass-lb__item', item.separatorBefore && 'glass-lb__item--sep', item.isDestructive && 'glass-lb__item--destructive')}
    >
      <span className="glass-lb__check" aria-hidden><GlyphCheck /></span>
      {item.icon && <span className="glass-lb__icon" aria-hidden>{item.icon}</span>}
      <span className="glass-lb__text">
        <Text slot="label" className="glass-lb__label">{item.label}</Text>
        {item.description && <Text slot="description" className="glass-lb__desc">{item.description}</Text>}
      </span>
    </ListBoxItem>
  );
}

/** Items with children become titled sections (Select/ComboBox contract). */
export function renderItem(item: Item): ReactNode {
  if (!item.children) return renderLeaf(item);
  return (
    <ListBoxSection id={item.id} className="glass-lb__section">
      <Header className="glass-lb__head">{item.label}</Header>
      <Collection items={item.children}>{renderLeaf}</Collection>
    </ListBoxSection>
  );
}

/* ------------------------------------------------------------ steppers */
/**
 * NSDatePicker's stepper: raises/lowers the segment that last had focus (the first
 * editable one otherwise) by sending it ArrowUp/ArrowDown, which RAC's DateSegment
 * handles. Keeps all behavior in RAC; the stepper is pointer-only (keyboard users
 * already have the arrows), so it is hidden from the tab order and the a11y tree.
 */
export function SegmentStepper() {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const row = ref.current?.parentElement;
    if (!row) return;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t.matches('[data-type]:not([data-type="literal"])')) last.current = t;
    };
    row.addEventListener('focusin', onFocus);
    return () => row.removeEventListener('focusin', onFocus);
  }, []);
  const step = (key: 'ArrowUp' | 'ArrowDown') => {
    const row = ref.current?.parentElement;
    const seg =
      (last.current && row?.contains(last.current) ? last.current : null) ??
      row?.querySelector<HTMLElement>('[data-type]:not([data-type="literal"]):not([aria-readonly="true"])');
    if (!seg || seg.getAttribute('aria-disabled') === 'true') return;
    seg.focus();
    seg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  };
  const btn = (key: 'ArrowUp' | 'ArrowDown', glyph: ReactNode, cls: string) => (
    <span
      role="presentation"
      className={cx('glass-nf__btn', cls)}
      onMouseDown={(e) => {
        e.preventDefault();
        step(key);
      }}
    >
      {glyph}
    </span>
  );
  return (
    <div ref={ref} className="glass-nf__stepper glass-dp__stepper" aria-hidden>
      {btn('ArrowUp', <GlyphUp size={7} />, 'glass-nf__btn--inc')}
      {btn('ArrowDown', <GlyphDown size={7} />, 'glass-nf__btn--dec')}
    </div>
  );
}

export function Segments({ slot }: { slot?: 'start' | 'end' }) {
  return (
    <DateInput className="glass-dp__input" slot={slot}>
      {(segment) => <DateSegment segment={segment} className="glass-dp__seg" />}
    </DateInput>
  );
}

/* ------------------------------------------------------------ calendar */
function CalendarBody({ range }: { range?: boolean }) {
  return (
    <>
      <header className="glass-cal__head">
        <Heading className="glass-cal__title" />
        <div className="glass-cal__nav">
          <Button slot="previous" className="glass-cal__arrow" aria-label="Previous month"><span className="glass-icon-dir"><GlyphChevronLeft /></span></Button>
          <Button slot="next" className="glass-cal__arrow" aria-label="Next month"><span className="glass-icon-dir"><GlyphChevronRight /></span></Button>
        </div>
      </header>
      <CalendarGrid className="glass-cal__grid" weekdayStyle="narrow">
        <CalendarGridHeader>{(day) => <CalendarHeaderCell className="glass-cal__dow">{day}</CalendarHeaderCell>}</CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell
              date={date}
              className={({ isToday }) => cx('glass-cal__cell', isToday && 'is-today', range && 'is-range')}
            />
          )}
        </CalendarGridBody>
      </CalendarGrid>
    </>
  );
}

/** Calendar or RangeCalendar with the Apple body; works standalone and inside a DatePicker popover. */
export function CalendarView({
  range,
  value,
  defaultValue,
  onChange,
  rangeValue,
  defaultRangeValue,
  onRangeChange,
  minValue,
  maxValue,
  isDateUnavailable,
  'aria-label': ariaLabel,
  style,
}: {
  range?: boolean;
  value?: DateValue | null;
  defaultValue?: DateValue;
  onChange?: (v: DateValue) => void;
  rangeValue?: { start: DateValue; end: DateValue } | null;
  defaultRangeValue?: { start: DateValue; end: DateValue };
  onRangeChange?: (v: { start: DateValue; end: DateValue }) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  isDateUnavailable?: (d: DateValue) => boolean;
  'aria-label'?: string;
  style?: CSSProperties;
}) {
  if (range) {
    return (
      <RACRangeCalendar
        className="glass-cal glass-cal--range"
        aria-label={ariaLabel ?? 'Date range'}
        minValue={minValue}
        maxValue={maxValue}
        isDateUnavailable={isDateUnavailable}
        value={rangeValue}
        defaultValue={defaultRangeValue}
        onChange={onRangeChange}
        style={style}
      >
        <CalendarBody range />
      </RACRangeCalendar>
    );
  }
  return (
    <RACCalendar
      className="glass-cal"
      aria-label={ariaLabel ?? 'Calendar'}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      isDateUnavailable={isDateUnavailable}
      style={style}
    >
      <CalendarBody />
    </RACCalendar>
  );
}
