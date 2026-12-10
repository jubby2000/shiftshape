'use client';
import { Card, CodeBlock } from '@shiftshape/core';
import { Section } from './Section';

const solution = `function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  throw new Error('no pair');
}`;

export default function CodeBlockDemo() {
  return (
    <>
      <Section title="Basic" note="The theme's mono font and code background; line breaks and indentation are kept" layout="block">
        <div className="max-w-2xl">
          <CodeBlock code={solution} language="ts" aria-label="Solution" />
        </div>
      </Section>
      <Section title="Without the bar" layout="block">
        <div className="max-w-2xl">
          <CodeBlock code="npm install @shiftshape/core @shiftshape/theme-linear" showCopy={false} />
        </div>
      </Section>
      <Section title="Wrapping long lines" note="wrap breaks long lines instead of scrolling sideways" layout="block">
        <div className="max-w-md">
          <CodeBlock wrap language="json" code={`{"error":"RATE_LIMITED","message":"Too many requests from 203.0.113.7 in the last minute; retry after 30 seconds","retryAfter":30}`} />
        </div>
      </Section>
      <Section title="In context" note="Inside a Card" layout="block">
        <div className="max-w-2xl">
          <Card title="Reference solution" subtitle="O(n) time, O(n) space">
            <CodeBlock code={solution} language="ts" />
          </Card>
        </div>
      </Section>
    </>
  );
}
