'use client';
import { useState } from 'react';
import { CalendarDate, type DateValue } from '@internationalized/date';
import { DateRangePicker, Card, Button, NumberField } from '@shiftshape/core';
import { Section } from './Section';

type Range = { start: DateValue; end: DateValue } | null;

export default function DateRangePickerDemo() {
  const [stay, setStay] = useState<Range>({ start: new CalendarDate(2026, 12, 20), end: new CalendarDate(2026, 12, 27) });
  const [bad, setBad] = useState<Range>({ start: new CalendarDate(2026, 1, 1), end: new CalendarDate(2026, 3, 31) });
  const nights = stay ? stay.end.compare(stay.start) : 0;
  return (
    <>
      <Section title="Basic" layout="grid">
        <DateRangePicker label="Stay" value={stay} onChange={setStay} />
        <DateRangePicker label="Reporting period" description="Up to 90 days" />
      </Section>
      <Section title="Min / max" layout="grid">
        <DateRangePicker label="Vacation (2027)" minValue={new CalendarDate(2027, 1, 1)} maxValue={new CalendarDate(2027, 12, 31)} />
      </Section>
      <Section title="States" layout="grid">
        <DateRangePicker label="Export range" value={bad} onChange={setBad} isInvalid errorMessage="Exports are limited to 31 days." />
        <DateRangePicker label="Disabled" isDisabled defaultValue={{ start: new CalendarDate(2026, 6, 1), end: new CalendarDate(2026, 6, 7) }} />
        <DateRangePicker label="Read-only" isReadOnly defaultValue={{ start: new CalendarDate(2026, 8, 10), end: new CalendarDate(2026, 8, 14) }} />
      </Section>
      <Section title="In context" note="Hotel booking" layout="block">
        <div className="max-w-lg">
          <Card
            title="Casa Azul, Lisbon"
            subtitle="$148 / night"
            actions={<Button isDisabled={!stay}>Reserve · ${(nights * 148).toLocaleString()}</Button>}
          >
            <div className="flex flex-wrap gap-4">
              <DateRangePicker label="Check-in / check-out" value={stay} onChange={setStay} />
              <div className="w-32">
                <NumberField label="Guests" defaultValue={2} minValue={1} maxValue={4} />
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
