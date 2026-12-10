'use client';
import { useState } from 'react';
import { ComboBox, Card, Button, type Key, type Item } from '@shiftshape/core';
import { Section } from './Section';

const cities: Item[] = [
  'Amsterdam', 'Austin', 'Barcelona', 'Berlin', 'Boston', 'Chicago', 'Copenhagen', 'Denver', 'Dublin',
  'Lisbon', 'London', 'Madrid', 'Melbourne', 'Montréal', 'New York', 'Paris', 'Seattle', 'Tokyo', 'Toronto',
].map((c) => ({ id: c.toLowerCase(), label: c }));

const assignees: Item[] = [
  { id: 'team', label: 'Team', children: [
    { id: 'nina', label: 'Nina Patel', description: 'nina@orbit.dev' },
    { id: 'tom', label: 'Tom Becker', description: 'tom@orbit.dev' },
    { id: 'yuki', label: 'Yuki Tanaka', description: 'yuki@orbit.dev' },
  ] },
  { id: 'guests', label: 'Guests', children: [
    { id: 'ext', label: 'Sofia Rossi', description: 'sofia@agency.it', isDisabled: true },
  ] },
];

export default function ComboBoxDemo() {
  const [city, setCity] = useState<Key | null>(null);
  const [input, setInput] = useState('');
  return (
    <>
      <Section title="Basic" layout="grid">
        <ComboBox label="City" items={cities} placeholder="Start typing" />
        <ComboBox label="City" items={cities} defaultSelectedKey="lisbon" description="Where you’re based" />
      </Section>
      <Section title="Grouped with descriptions" layout="grid">
        <ComboBox label="Assignee" items={assignees} placeholder="Search people" />
      </Section>
      <Section title="Custom value" note="allowsCustomValue" layout="grid">
        <ComboBox label="Tag" items={['design', 'research', 'ops'].map((t) => ({ id: t, label: t }))} allowsCustomValue inputValue={input} onInputChange={setInput} placeholder="Pick or create" />
      </Section>
      <Section title="States" layout="grid">
        <ComboBox label="Destination" isRequired items={cities} selectedKey={city} onSelectionChange={setCity} isInvalid={!city} errorMessage="Choose a destination." />
        <ComboBox label="Disabled" isDisabled items={cities} defaultSelectedKey="paris" />
        <ComboBox label="Read-only" isReadOnly items={cities} defaultSelectedKey="tokyo" />
      </Section>
      <Section title="In context" note="Flight search" layout="block">
        <div className="max-w-2xl">
          <Card title="Find flights" actions={<Button>Search flights</Button>}>
            <div className="grid grid-cols-2 gap-4">
              <ComboBox label="From" items={cities} defaultSelectedKey="seattle" />
              <ComboBox label="To" items={cities} selectedKey={city} onSelectionChange={setCity} placeholder="Where to?" />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
