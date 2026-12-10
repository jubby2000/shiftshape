'use client';
import { BulletList, Card, Text } from '@shiftshape/core';
import { Section } from './Section';

export default function BulletListDemo() {
  return (
    <>
      <Section title="Bullets" layout="block">
        <div className="max-w-lg">
          <BulletList
            items={[
              'Clarify the input size and whether it fits in memory.',
              'State the brute-force approach and its cost first.',
              'Name the data structure before you write code.',
            ]}
          />
        </div>
      </Section>
      <Section title="Numbered, with a nested list" layout="block">
        <div className="max-w-lg">
          <BulletList
            ordered
            items={[
              'Read the prompt twice.',
              <>
                Ask about edge cases:
                <BulletList items={['Empty input', 'Duplicates', 'Negative numbers']} gap="2xs" />
              </>,
              <>
                Write the signature, for example{' '}
                <Text variant="code" size="sm">
                  twoSum(nums, target)
                </Text>
                .
              </>,
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Inside a Card" layout="block">
        <div className="max-w-lg">
          <Card title="What good answers include">
            <Text tone="muted">Interviewers listen for these three things.</Text>
            <BulletList items={['A working solution', 'Its time and space cost', 'One thing you would improve']} />
          </Card>
        </div>
      </Section>
    </>
  );
}
