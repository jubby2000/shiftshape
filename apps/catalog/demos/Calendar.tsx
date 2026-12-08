'use client';
import { useState } from 'react';
import { CalendarDate, isWeekend, type DateValue } from '@internationalized/date';
import { Calendar, Card, List, Badge, type DateRange } from '@shapeshift/core';
import { Section } from './Section';

const slots: Record<string, string[]> = {
  '2026-12-08': ['9:00 AM', '11:30 AM', '3:00 PM'],
  '2026-12-09': ['10:00 AM', '1:00 PM'],
  '2026-12-10': ['9:30 AM'],
};

export default function CalendarDemo() {
  const [day, setDay] = useState<DateValue>(new CalendarDate(2026, 12, 8));
  const times = slots[day.toString()] ?? [];
  const [stay, setStay] = useState<DateRange>({ start: new CalendarDate(2026, 12, 18), end: new CalendarDate(2026, 12, 22) });
  return (
    <>
      <Section title="Single date">
        <Calendar aria-label="Pick a date" defaultValue={new CalendarDate(2026, 12, 7)} />
      </Section>
      <Section title="Range" note="isRange (uncontrolled)">
        <Calendar aria-label="Trip dates" isRange />
      </Section>
      <Section title="Range, controlled" note="rangeValue + onRangeChange">
        <div className="flex flex-col gap-3">
          <Calendar aria-label="Stay" isRange rangeValue={stay} onRangeChange={setStay} />
          <span className="font-mono text-xs opacity-70">
            {stay.start.toString()} → {stay.end.toString()}
          </span>
        </div>
      </Section>
      <Section title="Min / max + unavailable" note="Weekends unavailable, only December 2026">
        <Calendar
          aria-label="Appointment"
          minValue={new CalendarDate(2026, 12, 1)}
          maxValue={new CalendarDate(2026, 12, 31)}
          isDateUnavailable={(d) => isWeekend(d, 'en-US')}
          defaultValue={new CalendarDate(2026, 12, 15)}
        />
      </Section>
      <Section title="In context" note="Booking a consultation" layout="block">
        <div className="max-w-2xl">
          <Card title="Book a 30-minute call" subtitle="with Dr. Alicia Moreno">
            <div className="flex flex-wrap gap-6">
              <Calendar
                aria-label="Consultation date"
                value={day}
                onChange={setDay}
                minValue={new CalendarDate(2026, 12, 7)}
                isDateUnavailable={(d) => isWeekend(d, 'en-US')}
              />
              <div className="flex min-w-[200px] flex-1 flex-col gap-2">
                <div className="flex items-center gap-2">
                  <strong>{day.toString()}</strong>
                  <Badge tone={times.length ? 'positive' : 'neutral'}>{times.length}</Badge>
                </div>
                {times.length ? (
                  <List aria-label="Times" selectionMode="single" items={times.map((t) => ({ id: t, title: t, hasChevron: true }))} />
                ) : (
                  <span className="opacity-70">No openings. Try Dec 8–10.</span>
                )}
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
