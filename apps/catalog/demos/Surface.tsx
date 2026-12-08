'use client';
import { Surface, Column, Row, Grid, Text, Heading, Button, Switch, Spacer, Icon, IconButton } from '@shapeshift/core';
import { Section } from './Section';

export default function SurfaceDemo() {
  return (
    <>
      <Section title="Variants" note="Try the Apple theme on the Hills or Busy backdrop for 'floating'" layout="block">
        <Grid minColumnWidth="sm" gap="md">
          {(['base', 'raised', 'sunken', 'floating'] as const).map((v) => (
            <Surface key={v} variant={v} padding="lg">
              <Column gap="2xs">
                <Heading level={4}>{v}</Heading>
                <Text tone="muted" size="sm">
                  {v === 'base' && 'Same as the page.'}
                  {v === 'raised' && 'A card above the page.'}
                  {v === 'sunken' && 'An inset well.'}
                  {v === 'floating' && 'An overlay-style panel.'}
                </Text>
              </Column>
            </Surface>
          ))}
        </Grid>
      </Section>
      <Section title="Padding and radius" layout="block">
        <Row wrap gap="md" align="start">
          <Surface variant="raised" padding="xs" radius="sm"><Text size="sm">xs / sm</Text></Surface>
          <Surface variant="raised" padding="md" radius="md"><Text size="sm">md / md</Text></Surface>
          <Surface variant="raised" padding="xl" radius="xl"><Text size="sm">xl / xl</Text></Surface>
        </Row>
      </Section>
      <Section title="In context" note="A floating player over content, and a settings group" layout="block">
        <Grid minColumnWidth="md" gap="lg" align="start">
          <Surface variant="floating" padding="md">
            <Row gap="sm">
              <Column gap="3xs" grow>
                <Text weight="bold">Holocene</Text>
                <Text variant="caption" tone="muted">Bon Iver · 2:41 / 5:37</Text>
              </Column>
              <IconButton aria-label="Favorite" icon={<Icon name="heart" />} variant="ghost" />
              <IconButton aria-label="Share" icon={<Icon name="share" />} variant="ghost" />
            </Row>
          </Surface>
          <Surface variant="raised" padding="md">
            <Column gap="sm">
              <Heading level={4} size="sm">Notifications</Heading>
              <Row><Text>Email digests</Text><Spacer /><Switch defaultSelected aria-label="Email digests" /></Row>
              <Row><Text>Push alerts</Text><Spacer /><Switch aria-label="Push alerts" /></Row>
              <Row justify="end"><Button size="sm" variant="ghost">Manage</Button></Row>
            </Column>
          </Surface>
        </Grid>
      </Section>
    </>
  );
}
