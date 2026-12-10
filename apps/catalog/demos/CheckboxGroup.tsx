'use client';
import { useState } from 'react';
import { CheckboxGroup, Button, Card } from '@shiftshape/core';
import { Section } from './Section';

const toppings = [
  { value: 'cheese', label: 'Extra cheese' },
  { value: 'mushroom', label: 'Mushrooms' },
  { value: 'olive', label: 'Kalamata olives' },
  { value: 'basil', label: 'Fresh basil' },
];

const notify = [
  { value: 'mentions', label: 'Mentions', description: 'When someone @mentions you' },
  { value: 'replies', label: 'Replies', description: 'Replies to threads you follow' },
  { value: 'digest', label: 'Weekly digest', description: 'Every Monday at 9:00' },
  { value: 'marketing', label: 'Product news', description: 'Managed by your admin', isDisabled: true },
];

export default function CheckboxGroupDemo() {
  const [value, setValue] = useState<string[]>(['mentions', 'replies']);
  const [days, setDays] = useState<string[]>([]);
  return (
    <>
      <Section title="Vertical" layout="block">
        <CheckboxGroup label="Toppings" description="Each adds $1.50" options={toppings} defaultValue={['cheese']} />
      </Section>
      <Section title="Horizontal" layout="block">
        <CheckboxGroup
          label="Work days"
          orientation="horizontal"
          options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => ({ value: d, label: d }))}
          defaultValue={['Mon', 'Tue', 'Wed', 'Thu']}
        />
      </Section>
      <Section title="With descriptions and a disabled option" layout="block">
        <CheckboxGroup label="Email me about" options={notify} value={value} onChange={setValue} />
      </Section>
      <Section title="Invalid / required" layout="block">
        <CheckboxGroup
          label="Delivery days"
          isRequired
          isInvalid={days.length === 0}
          errorMessage="Pick at least one day."
          orientation="horizontal"
          options={['Sat', 'Sun'].map((d) => ({ value: d, label: d }))}
          value={days}
          onChange={setDays}
        />
      </Section>
      <Section title="Disabled / read-only" layout="block">
        <div className="flex flex-wrap gap-10">
          <CheckboxGroup label="Disabled" isDisabled options={toppings.slice(0, 2)} defaultValue={['cheese']} />
          <CheckboxGroup label="Read-only" isReadOnly options={toppings.slice(0, 2)} defaultValue={['mushroom']} />
        </div>
      </Section>
      <Section title="In context" note="Notification settings card" layout="block">
        <div className="max-w-md">
          <Card title="Notifications" subtitle="jordan.kim@lumen.dev" actions={<Button>Save preferences</Button>}>
            <CheckboxGroup aria-label="Notifications" options={notify} value={value} onChange={setValue} />
          </Card>
        </div>
      </Section>
    </>
  );
}
