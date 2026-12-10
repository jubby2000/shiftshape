'use client';
import { Row, Column, Spacer, Text, Button, Heading, IconButton, Icon } from '@shiftshape/core';
import { Section } from './Section';
import { Tile } from './layout-parts';

export default function SpacerDemo() {
  return (
    <>
      <Section title="Flexible" note="<Spacer /> takes the free space" layout="block">
        <Column gap="sm">
          <Row border radius="md" padding="xs" gap="xs">
            <Tile>Left</Tile>
            <Spacer />
            <Tile>Right</Tile>
          </Row>
          <Row border radius="md" padding="xs" gap="xs">
            <Tile>A</Tile>
            <Spacer />
            <Tile>B</Tile>
            <Spacer />
            <Tile>C</Tile>
          </Row>
        </Column>
      </Section>
      <Section title="Fixed size" note='<Spacer size="xl" /> adds one fixed step' layout="block">
        <Row border radius="md" padding="xs" gap="none">
          <Tile>A</Tile>
          <Spacer size="xl" />
          <Tile>B</Tile>
        </Row>
      </Section>
      <Section title="In context" note="A page header" layout="block">
        <Row gap="sm">
          <Heading level={3}>Invoices</Heading>
          <Text tone="muted">128 total</Text>
          <Spacer />
          <IconButton aria-label="Filter" icon={<Icon name="filter" />} variant="ghost" />
          <Button iconStart={<Icon name="add" />}>New invoice</Button>
        </Row>
      </Section>
    </>
  );
}
