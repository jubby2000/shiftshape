'use client';
import { useState } from 'react';
import { CalendarDate, CalendarDateTime, type DateValue } from '@internationalized/date';
import { DatePicker, Card, Button, TextField } from '@shapeshift/core';
import { Section } from './Section';

export default function DatePickerDemo() {
  const [due, setDue] = useState<DateValue | null>(new CalendarDate(2026, 12, 18));
  const [dob, setDob] = useState<DateValue | null>(new CalendarDate(2012, 4, 9));
  const tooYoung = !!dob && dob.compare(new CalendarDate(2008, 12, 7)) > 0;
  return (
    <>
      <Section title="Basic" layout="grid">
        <DatePicker label="Due date" value={due} onChange={setDue} />
        <DatePicker label="Start date" description="First day of the contract" />
        <DatePicker aria-label="Date" defaultValue={new CalendarDate(2026, 1, 1)} />
      </Section>
      <Section title="With time" note="granularity hour / minute" layout="grid">
        <DatePicker label="Meeting" granularity="minute" defaultValue={new CalendarDateTime(2026, 12, 9, 14, 30)} />
        <DatePicker label="Reminder" granularity="hour" defaultValue={new CalendarDateTime(2026, 12, 10, 9)} />
      </Section>
      <Section title="Min / max" layout="grid">
        <DatePicker label="Delivery (next 14 days)" minValue={new CalendarDate(2026, 12, 8)} maxValue={new CalendarDate(2026, 12, 21)} defaultValue={new CalendarDate(2026, 12, 10)} />
      </Section>
      <Section title="States" layout="grid">
        <DatePicker label="Date of birth" isRequired value={dob} onChange={setDob} isInvalid={tooYoung} errorMessage="You must be 18 or older." />
        <DatePicker label="Disabled" isDisabled defaultValue={new CalendarDate(2026, 3, 14)} />
        <DatePicker label="Read-only" isReadOnly defaultValue={new CalendarDate(2025, 11, 2)} />
      </Section>
      <Section title="In context" note="New task form" layout="block">
        <div className="max-w-md">
          <Card title="New task" actions={<><Button variant="ghost">Cancel</Button><Button>Create task</Button></>}>
            <div className="flex flex-col gap-4">
              <TextField label="Title" defaultValue="Prepare Q1 budget review" />
              <DatePicker label="Due" value={due} onChange={setDue} />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
