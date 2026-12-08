'use client';
import { Heading, Text, Column } from '@shapeshift/core';
import { Section } from './Section';

export default function HeadingDemo() {
  return (
    <>
      <Section title="Levels (default sizes)" layout="block">
        <Column gap="sm">
          {([1, 2, 3, 4, 5, 6] as const).map((l) => (
            <Heading key={l} level={l}>Heading level {l}</Heading>
          ))}
        </Column>
      </Section>
      <Section title="Sizes" note="size changes the look; level stays semantic" layout="block">
        <Column gap="sm">
          {(['display', 'xl', 'lg', 'md', 'sm', 'xs'] as const).map((s) => (
            <Heading key={s} level={2} size={s}>{s} · Weekly report</Heading>
          ))}
        </Column>
      </Section>
      <Section title="Tones" layout="block">
        <Column gap="xs">
          <Heading level={3} tone="accent">Accent heading</Heading>
          <Heading level={3} tone="critical">Critical heading</Heading>
          <Heading level={3} tone="muted">Muted heading</Heading>
        </Column>
      </Section>
      <Section title="In context" note="Article header" layout="block">
        <Column gap="xs">
          <Text variant="label" tone="accent">Engineering</Text>
          <Heading level={1} size="display">How we cut build times by 60%</Heading>
          <Text tone="muted">Ines Duarte · 8 min read · Dec 4, 2026</Text>
        </Column>
      </Section>
    </>
  );
}
