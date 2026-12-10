'use client';
import { Box, Row, Text } from '@shiftshape/core';
import { Section } from './Section';
import { steps } from './layout-parts';

export default function BoxDemo() {
  return (
    <>
      <Section title="Padding" note="padding, paddingX / paddingY, and per side" layout="block">
        <Row wrap gap="sm" align="start">
          {steps.map((s) => (
            <Box key={s} padding={s} border radius="md">
              <Text variant="code" size="sm">{s}</Text>
            </Box>
          ))}
        </Row>
      </Section>
      <Section title="Radius" layout="block">
        <Row wrap gap="sm">
          {(['none', 'sm', 'md', 'lg', 'xl', 'full'] as const).map((r) => (
            <Box key={r} paddingX="md" paddingY="sm" border radius={r}>
              <Text variant="code" size="sm">{r}</Text>
            </Box>
          ))}
        </Row>
      </Section>
      <Section title="Overflow" layout="block">
        <Row gap="md" align="start">
          <Box padding="sm" border radius="md" overflow="auto" className="h-24 w-56">
            <Text size="sm">
              Box with overflow=&quot;auto&quot; scrolls. Lisbon, Porto, Faro, Coimbra, Braga, Évora, Aveiro, Sintra,
              Cascais, Óbidos, Tomar, Guimarães, Viseu, Lagos, Tavira.
            </Text>
          </Box>
        </Row>
      </Section>
    </>
  );
}
