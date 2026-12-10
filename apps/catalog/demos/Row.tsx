'use client';
import { Row, Column, Spacer, Text, Button, IconButton, Icon, Avatar, Badge } from '@shiftshape/core';
import { Section } from './Section';
import { Tile, steps } from './layout-parts';

export default function RowDemo() {
  return (
    <>
      <Section title="Gap scale" note="gap names map to the theme's spacing steps" layout="block">
        <Column gap="sm">
          {steps.map((s) => (
            <Row key={s} gap={s}>
              <Text variant="code" size="sm">{s.padEnd(3, ' ')}</Text>
              <Tile>A</Tile>
              <Tile>B</Tile>
              <Tile>C</Tile>
            </Row>
          ))}
        </Column>
      </Section>
      <Section title="Justify" layout="block">
        <Column gap="sm">
          {(['start', 'center', 'end', 'between', 'around', 'evenly'] as const).map((j) => (
            <Row key={j} justify={j} gap="xs" border radius="md" padding="xs">
              <Tile>{j}</Tile>
              <Tile>B</Tile>
              <Tile>C</Tile>
            </Row>
          ))}
        </Column>
      </Section>
      <Section title="Wrap" layout="block">
        <Row wrap gap="xs">
          {['Design', 'Engineering', 'Marketing', 'Sales', 'Support', 'Finance', 'Legal', 'People', 'Operations', 'Research'].map((t) => (
            <Tile key={t}>{t}</Tile>
          ))}
        </Row>
      </Section>
      <Section title="In context" note="A list row: avatar, text, Spacer, actions" layout="block">
        <Row gap="sm" padding="sm" border radius="lg">
          <Avatar name="Priya Raman" status="online" />
          <Column gap="3xs">
            <Text weight="medium">Priya Raman</Text>
            <Text variant="caption" tone="muted">Shared “Q1 roadmap.pdf” · 2m ago</Text>
          </Column>
          <Spacer />
          <Badge tone="accent">New</Badge>
          <IconButton aria-label="More" icon={<Icon name="more" />} variant="ghost" />
          <Button size="sm" variant="secondary">Open</Button>
        </Row>
      </Section>
    </>
  );
}
