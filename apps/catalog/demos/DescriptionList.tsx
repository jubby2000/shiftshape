'use client';
import { Badge, Card, DescriptionList } from '@shiftshape/core';
import { Section } from './Section';

export default function DescriptionListDemo() {
  return (
    <>
      <Section title="Columns" note="Term beside its description" layout="block">
        <div className="max-w-lg">
          <DescriptionList
            items={[
              { term: 'Difficulty', description: <Badge tone="warning" variant="subtle">Medium</Badge> },
              { term: 'Time limit', description: '45 minutes' },
              { term: 'Topics', description: 'Hash maps, two pointers' },
              { term: 'Last attempt', description: 'Dec 9, passed 11 of 12 tests' },
            ]}
          />
        </div>
      </Section>
      <Section title="Stacked" note="Term above its description, for long values" layout="block">
        <div className="max-w-sm">
          <DescriptionList
            layout="stacked"
            items={[
              { term: 'Prompt', description: 'Given an array of integers and a target, return the indices of the two numbers that add up to the target.' },
              { term: 'Follow-up', description: 'Can you do it in one pass?' },
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Inside a Card" layout="block">
        <div className="max-w-md">
          <Card title="Invoice INV-1044" subtitle="Globex Corporation">
            <DescriptionList
              items={[
                { term: 'Issued', description: 'Oct 21, 2026' },
                { term: 'Due', description: 'Nov 20, 2026' },
                { term: 'Status', description: <Badge tone="critical">Overdue</Badge> },
                { term: 'Amount', description: '$3,200.00' },
              ]}
            />
          </Card>
        </div>
      </Section>
    </>
  );
}
