'use client';
import { useContext, useState } from 'react';
import {
  Button as RACButton,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  ListBox,
  ListBoxItem,
  RangeCalendarStateContext,
} from 'react-aria-components';
import { useDateFormatter } from 'react-aria';
import type { CalendarDate } from '@internationalized/date';
import { CheckIcon, ChevronEndIcon, ChevronStartIcon } from '../icons';
import { ArrowDropDownIcon } from './text-input-icons';
import { Ripple } from './ripple';

/**
 * Body of the M3 docked date picker, shared by Calendar, RangeCalendar, DatePicker and DateRangePicker.
 * Must render inside a RAC <Calendar> or <RangeCalendar> (reads its state from context).
 *
 * Anatomy (m3.material.io/components/date-pickers, "docked"):
 *   header 64dp: [<] Month [v] [>]   [<] Year [v] [>]   (menu buttons 40dp, label-large, 18dp arrow icon)
 *   weekday row + 6x7 grid of 48dp date containers with a 40dp circular state layer / selection
 *   Month / year menu buttons swap the grid for a 48dp list (menu-list-item, body-large, check on selected).
 * Tokens: material-web `_md-comp-date-picker-docked.scss` (date-container 48, state-layer 40, today outline 1px
 * primary, selected primary/on-primary, outside month 38%) and `_md-comp-date-picker-modal.scss`
 * (range-selection-active-indicator 40dp in secondary-container, in-range label on-secondary-container).
 */

type View = 'days' | 'months' | 'years';

type CalState = {
  focusedDate: CalendarDate;
  setFocusedDate: (d: CalendarDate) => void;
  timeZone: string;
  minValue?: { compare: (d: CalendarDate) => number } | null;
  maxValue?: { compare: (d: CalendarDate) => number } | null;
  isDisabled: boolean;
};

const lastDay = (d: CalendarDate) => d.set({ day: 1 }).add({ months: 1 }).subtract({ days: 1 });
/** True if no day of d's month lies inside [min, max]. */
function monthOutOfRange(s: CalState, d: CalendarDate) {
  const first = d.set({ day: 1 });
  if (s.minValue && s.minValue.compare(lastDay(first)) > 0) return true;
  if (s.maxValue && s.maxValue.compare(first) < 0) return true;
  return false;
}

/** Month arrows use RAC's previous / next slots; year arrows opt out of the Calendar button context (slot={null}). */
function NavButton({ dir, label, isDisabled, onPress, slot = null }: { dir: -1 | 1; label: string; isDisabled?: boolean; onPress?: () => void; slot?: 'previous' | 'next' | null }) {
  return (
    <RACButton slot={slot} className="material-cal__nav md-stateful" aria-label={label} isDisabled={isDisabled} onPress={onPress}>
      <Ripple centered />
      {dir < 0 ? <ChevronStartIcon size={24} /> : <ChevronEndIcon size={24} />}
    </RACButton>
  );
}

export function CalendarBody({ range = false }: { range?: boolean }) {
  const single = useContext(CalendarStateContext);
  const multi = useContext(RangeCalendarStateContext);
  const state = (range ? multi : single) as unknown as CalState | null;
  const [view, setView] = useState<View>('days');
  const monthFmt = useDateFormatter({ month: 'short', timeZone: state?.timeZone });
  const monthLong = useDateFormatter({ month: 'long', timeZone: state?.timeZone });
  const yearFmt = useDateFormatter({ year: 'numeric', timeZone: state?.timeZone });
  if (!state) return null;
  const f = state.focusedDate;
  const tz = state.timeZone;
  const go = (d: CalendarDate) => state.setFocusedDate(d);
  const shift = (unit: 'months' | 'years', n: number) => f.set({ day: 1 }).add({ [unit]: n });
  const dis = state.isDisabled;

  const years: number[] = [];
  const y0 = state.minValue ? (state.minValue as unknown as CalendarDate).year : f.year - 100;
  const y1 = state.maxValue ? (state.maxValue as unknown as CalendarDate).year : f.year + 100;
  for (let y = y0; y <= y1; y++) years.push(y);

  const toggle = (v: View) => setView((cur) => (cur === v ? 'days' : v));

  return (
    <div className="material-cal__body" data-view={view} data-range={range || undefined}>
      <header className="material-cal__header">
        <div className="material-cal__group" data-hidden={view === 'years' || undefined}>
          {view === 'days' && <NavButton dir={-1} label="Previous month" slot="previous" />}
          <RACButton slot={null} className="material-cal__menu md-stateful" isDisabled={dis} onPress={() => toggle('months')} aria-label={`${monthLong.format(f.toDate(tz))}, choose month`} aria-expanded={view === 'months'}>
            <Ripple />
            <span>{monthFmt.format(f.toDate(tz))}</span>
            <span className="material-cal__menu-arrow" data-open={view === 'months' || undefined}><ArrowDropDownIcon size={18} /></span>
          </RACButton>
          {view === 'days' && <NavButton dir={1} label="Next month" slot="next" />}
        </div>
        <div className="material-cal__group" data-hidden={view === 'months' || undefined}>
          {view === 'days' && <NavButton dir={-1} label="Previous year" isDisabled={dis || monthOutOfRange(state, shift('years', -1))} onPress={() => go(shift('years', -1))} />}
          <RACButton slot={null} className="material-cal__menu md-stateful" isDisabled={dis} onPress={() => toggle('years')} aria-label={`${f.year}, choose year`} aria-expanded={view === 'years'}>
            <Ripple />
            <span>{yearFmt.format(f.toDate(tz))}</span>
            <span className="material-cal__menu-arrow" data-open={view === 'years' || undefined}><ArrowDropDownIcon size={18} /></span>
          </RACButton>
          {view === 'days' && <NavButton dir={1} label="Next year" isDisabled={dis || monthOutOfRange(state, shift('years', 1))} onPress={() => go(shift('years', 1))} />}
        </div>
      </header>

      {view === 'days' && (
        <CalendarGrid className="material-cal__grid" weekdayStyle="narrow">
          <CalendarGridHeader>{(day) => <CalendarHeaderCell className="material-cal__weekday">{day}</CalendarHeaderCell>}</CalendarGridHeader>
          <CalendarGridBody>
            {(date) => (
              <CalendarCell date={date} className="material-cal__cell">
                {({ formattedDate }) => (
                  <span className="material-cal__day md-stateful">
                    <Ripple centered />
                    <span className="material-cal__num">{formattedDate}</span>
                  </span>
                )}
              </CalendarCell>
            )}
          </CalendarGridBody>
        </CalendarGrid>
      )}

      {view !== 'days' && (
        <ListBox
          className="material-cal__list"
          aria-label={view === 'months' ? 'Month' : 'Year'}
          selectionMode="single"
          disallowEmptySelection
          autoFocus
          selectedKeys={[view === 'months' ? f.month : f.year]}
          onSelectionChange={(keys) => {
            const k = Number([...(keys as Set<number>)][0]);
            if (!k) return;
            go(view === 'months' ? f.set({ month: k }) : f.set({ year: k }));
            setView('days');
          }}
        >
          {(view === 'months' ? Array.from({ length: 12 }, (_, i) => i + 1) : years).map((n) => {
            const d = view === 'months' ? f.set({ month: n, day: 1 }) : f.set({ year: n, day: 1 });
            const text = view === 'months' ? monthLong.format(d.toDate(tz)) : String(n);
            return (
              <ListBoxItem
                key={n}
                id={n}
                textValue={text}
                isDisabled={view === 'months' ? monthOutOfRange(state, d) : false}
                className="material-cal__option md-stateful"
                ref={(el: HTMLDivElement | null) => {
                  // Center the selected option in the list without scrolling the page (list is position: relative).
                  const list = el?.parentElement;
                  if (el && list && el.getAttribute('aria-selected') === 'true') list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
                }}
              >
                {({ isSelected }) => (
                  <>
                    <Ripple />
                    <span className="material-cal__option-check" aria-hidden>{isSelected && <CheckIcon size={24} />}</span>
                    <span className="material-cal__option-label">{text}</span>
                  </>
                )}
              </ListBoxItem>
            );
          })}
        </ListBox>
      )}
    </div>
  );
}
