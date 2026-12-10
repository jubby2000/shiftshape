'use client';
import { Box, Grid, Column, Text, Card, Button } from '@shiftshape/core';
import { Section } from './Section';
import { Tile } from './layout-parts';

const products = [
  { name: 'Linen overshirt', price: '$128', note: 'Sand · 4 sizes' },
  { name: 'Merino crew', price: '$96', note: 'Charcoal · 5 sizes' },
  { name: 'Canvas tote', price: '$48', note: 'Natural' },
  { name: 'Selvedge denim', price: '$165', note: 'Indigo · 8 sizes' },
  { name: 'Wool beanie', price: '$34', note: 'Rust' },
  { name: 'Leather belt', price: '$72', note: 'Tan · 3 sizes' },
];

export default function GridDemo() {
  return (
    <>
      <Section title="Fixed columns" note="columns={4}" layout="block">
        <Grid columns={4} gap="sm">
          {Array.from({ length: 8 }, (_, i) => (
            <Tile key={i}>Cell {i + 1}</Tile>
          ))}
        </Grid>
      </Section>
      <Section title="Templates" note="columns takes fr ratios, CSS sizes or a template string; collapseBelow stacks it on small screens" layout="block">
        <div className="flex flex-col gap-6">
          <Grid columns={[2, 3]} collapseBelow="sm">
            <Card title="2fr">Narrower column</Card>
            <Card title="3fr">Wider column</Card>
          </Grid>
          <Grid columns="minmax(0, 1fr) 300px" collapseBelow="md">
            <Card title="Main">The editor or main content takes the rest of the width.</Card>
            <Box sticky="md">
              <Card title="Side, 300px, sticky">Stays in view while the page scrolls (Box sticky).</Card>
            </Box>
          </Grid>
        </div>
      </Section>
      <Section title="Fit by width" note="minColumnWidth: as many columns as fit. Resize the window." layout="block">
        <Column gap="md">
          {(['xs', 'sm', 'md'] as const).map((w) => (
            <Column key={w} gap="2xs">
              <Text variant="code" size="sm">minColumnWidth=&quot;{w}&quot;</Text>
              <Grid minColumnWidth={w} gap="xs">
                {Array.from({ length: 6 }, (_, i) => (
                  <Tile key={i}>{i + 1}</Tile>
                ))}
              </Grid>
            </Column>
          ))}
        </Column>
      </Section>
      <Section title="Stretch vs fixed" note="3 items, minColumnWidth='sm'. Top: default (tiles keep their width). Bottom: stretch (items fill the row)." layout="block">
        <Column gap="md">
          <Grid minColumnWidth="sm" gap="sm">
            {['Open tasks', 'Active projects', 'Velocity'].map((t) => (
              <Tile key={t}>{t}</Tile>
            ))}
          </Grid>
          <Grid minColumnWidth="sm" gap="sm" stretch>
            {['Open tasks', 'Active projects', 'Velocity'].map((t) => (
              <Tile key={t}>{t}</Tile>
            ))}
          </Grid>
        </Column>
      </Section>
      <Section title="In context" note="Product grid" layout="block">
        <Grid minColumnWidth="sm" gap="md">
          {products.map((p) => (
            <Card key={p.name} title={p.name} subtitle={p.note} actions={<Button size="sm">{p.price}</Button>} />
          ))}
        </Grid>
      </Section>
    </>
  );
}
