'use client';
import { useState } from 'react';
import { SegmentedControl, Icon, Card, type Key } from '@shiftshape/core';
import { Section } from './Section';

export default function SegmentedControlDemo() {
  const [range, setRange] = useState<Key>('week');
  return (
    <>
      <Section title="Text">
        <SegmentedControl
          aria-label="Calendar view"
          defaultSelectedKey="month"
          items={[
            { id: 'day', label: 'Day' },
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
            { id: 'year', label: 'Year' },
          ]}
        />
      </Section>
      <Section title="Icon + text">
        <SegmentedControl
          aria-label="Layout"
          defaultSelectedKey="list"
          items={[
            { id: 'list', label: 'List', icon: <Icon name="menu" /> },
            { id: 'grid', label: 'Folders', icon: <Icon name="folder" /> },
          ]}
        />
      </Section>
      <Section title="Icon only">
        <SegmentedControl
          aria-label="Text style"
          defaultSelectedKey="b"
          items={[
            { id: 'b', icon: <Icon name="bold" /> },
            { id: 'i', icon: <Icon name="italic" /> },
            { id: 'u', icon: <Icon name="underline" /> },
          ]}
        />
      </Section>
      <Section title="Disabled item">
        <SegmentedControl
          aria-label="Plan"
          defaultSelectedKey="monthly"
          items={[
            { id: 'monthly', label: 'Monthly' },
            { id: 'yearly', label: 'Yearly' },
            { id: 'lifetime', label: 'Lifetime', isDisabled: true },
          ]}
        />
      </Section>
      <Section title="Full width" layout="block">
        <div className="max-w-md">
          <SegmentedControl
            aria-label="Shipping"
            isFullWidth
            defaultSelectedKey="standard"
            items={[
              { id: 'standard', label: 'Standard' },
              { id: 'express', label: 'Express' },
              { id: 'pickup', label: 'Pickup' },
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Analytics range switcher" layout="block">
        <div className="max-w-md">
          <Card title="Revenue" subtitle={`This ${range}`}>
            <div className="flex flex-col gap-4">
              <SegmentedControl
                aria-label="Range"
                isFullWidth
                selectedKey={range}
                onSelectionChange={setRange}
                items={[
                  { id: 'day', label: 'Day' },
                  { id: 'week', label: 'Week' },
                  { id: 'month', label: 'Month' },
                ]}
              />
              <div className="text-3xl font-semibold">
                {range === 'day' ? '$1,284' : range === 'week' ? '$9,410' : '$38,902'}
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
