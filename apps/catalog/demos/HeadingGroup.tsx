'use client';
import { Button, Column, Heading, HeadingGroup, Row, Text } from '@shiftshape/core';
import { Section } from './Section';

export default function HeadingGroupDemo() {
  return (
    <>
      <Section title="Basic" note="Eyebrow, heading and supporting text spaced as one unit" layout="block">
        <div className="max-w-lg">
          <HeadingGroup>
            <Text variant="label" tone="muted">Settings</Text>
            <Heading level={1}>Notifications</Heading>
            <Text tone="muted">Choose what we email you about.</Text>
          </HeadingGroup>
        </div>
      </Section>
      <Section
        title="In a server page"
        note="Column groups a Heading and Text by itself, but it cannot see them when a Next.js server component passes them in. HeadingGroup says it directly."
        layout="block"
      >
        <div className="max-w-lg">
          <Column>
            <HeadingGroup>
              <Heading level={2}>Applications</Heading>
              <Text tone="muted">64 sent, 7 interviews</Text>
            </HeadingGroup>
            <Text>Everything you applied to this year, newest first.</Text>
            <Row role="actions">
              <Button variant="outline">Export</Button>
              <Button>New application</Button>
            </Row>
          </Column>
        </div>
      </Section>
    </>
  );
}
