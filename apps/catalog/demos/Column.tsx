'use client';
import { Column, Row, Text, Heading, TextField, Checkbox, Button } from '@shapeshift/core';
import { Section } from './Section';
import { Tile } from './layout-parts';

export default function ColumnDemo() {
  return (
    <>
      <Section title="Align" note="stretch is the default for Column" layout="block">
        <Row gap="md" align="start">
          {(['stretch', 'start', 'center', 'end'] as const).map((a) => (
            <Column key={a} gap="xs" align={a} border radius="md" padding="xs" grow>
              <Text variant="code" size="sm">{a}</Text>
              <Tile>Short</Tile>
              <Tile>A longer item</Tile>
            </Column>
          ))}
        </Row>
      </Section>
      <Section title="Reverse" layout="block">
        <Column gap="xs" reverse>
          <Tile>1 (first in code)</Tile>
          <Tile>2</Tile>
          <Tile>3 (last in code)</Tile>
        </Column>
      </Section>
      <Section title="In context" note="A sign-in form: Column of fields, Row of actions" layout="block">
        <Column as="form" gap="lg" padding="lg" border radius="lg" width="full">
          <Column gap="2xs">
            <Heading level={3}>Sign in</Heading>
            <Text tone="muted">Use your work email.</Text>
          </Column>
          <Column gap="md">
            <TextField label="Email" type="email" placeholder="you@company.com" />
            <TextField label="Password" type="password" />
            <Checkbox defaultSelected>Keep me signed in</Checkbox>
          </Column>
          <Row justify="end" gap="xs">
            <Button variant="ghost">Forgot password?</Button>
            <Button>Sign in</Button>
          </Row>
        </Column>
      </Section>
    </>
  );
}
