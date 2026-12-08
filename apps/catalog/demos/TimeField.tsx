'use client';
import { useState } from 'react';
import { Time } from '@internationalized/date';
import { TimeField, Card, Switch, Button } from '@shapeshift/core';
import { Section } from './Section';

export default function TimeFieldDemo() {
  const [start, setStart] = useState<Time | null>(new Time(9, 0));
  const [end, setEnd] = useState<Time | null>(new Time(8, 30));
  const endBeforeStart = !!start && !!end && end.compare(start) <= 0;
  return (
    <>
      <Section title="Hour cycles" layout="grid">
        <TimeField label="12-hour" hourCycle={12} defaultValue={new Time(14, 45)} />
        <TimeField label="24-hour" hourCycle={24} defaultValue={new Time(14, 45)} />
        <TimeField label="Empty" description="Locale default cycle" />
      </Section>
      <Section title="States" layout="grid">
        <TimeField label="Starts" value={start} onChange={setStart} isRequired />
        <TimeField label="Ends" value={end} onChange={setEnd} isInvalid={endBeforeStart} errorMessage="End time must be after the start time." />
        <TimeField label="Disabled" isDisabled defaultValue={new Time(12, 0)} />
        <TimeField label="Read-only" isReadOnly defaultValue={new Time(18, 15)} />
      </Section>
      <Section title="In context" note="Do Not Disturb schedule" layout="block">
        <div className="max-w-md">
          <Card title="Do Not Disturb" subtitle="Silence notifications on a schedule" actions={<Button>Save schedule</Button>}>
            <div className="flex flex-col gap-4">
              <Switch defaultSelected>Scheduled</Switch>
              <div className="grid grid-cols-2 gap-4">
                <TimeField label="From" defaultValue={new Time(22, 0)} />
                <TimeField label="To" defaultValue={new Time(7, 0)} />
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
