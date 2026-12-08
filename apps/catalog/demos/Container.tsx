'use client';
import { Container, Column, Text } from '@shapeshift/core';
import { Section } from './Section';
import { Tile } from './layout-parts';

export default function ContainerDemo() {
  return (
    <Section title="Sizes" note="Centered, max width from the theme, side padding md" layout="block">
      <Column gap="sm">
        {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((s) => (
          <Container key={s} size={s}>
            <Tile>
              <Text variant="code" size="sm">size=&quot;{s}&quot;</Text>
            </Tile>
          </Container>
        ))}
      </Column>
    </Section>
  );
}
