'use client';
import { Card, CodeBlock, Disclosure, Text } from '@shiftshape/core';
import { Section } from './Section';

export default function DisclosureDemo() {
  return (
    <>
      <Section title="Show and hide" note="The label flips with openLabel; the button reports aria-expanded" layout="block">
        <div className="max-w-lg">
          <Disclosure label="Show answer" openLabel="Hide answer">
            <Text>A hash map from value to index gives O(n) time: for each number, look up target minus it.</Text>
          </Disclosure>
        </div>
      </Section>
      <Section title="Open by default" layout="block">
        <div className="max-w-lg">
          <Disclosure label="Details" defaultOpen>
            <Text tone="muted">Shown until the user hides it.</Text>
          </Disclosure>
        </div>
      </Section>
      <Section title="In context" note="A hint and a solution inside a Card" layout="block">
        <div className="max-w-xl">
          <Card title="Two Sum" subtitle="Easy · Arrays">
            <Text>Return the indices of the two numbers that add up to the target.</Text>
            <Disclosure label="Show hint" openLabel="Hide hint">
              <Text tone="muted">You only need one pass if you remember what you have seen.</Text>
            </Disclosure>
            <Disclosure label="Show solution" openLabel="Hide solution">
              <CodeBlock language="ts" code={`const seen = new Map();\nfor (const [i, n] of nums.entries()) {\n  if (seen.has(target - n)) return [seen.get(target - n), i];\n  seen.set(n, i);\n}`} />
            </Disclosure>
          </Card>
        </div>
      </Section>
    </>
  );
}
