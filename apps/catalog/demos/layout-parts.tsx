'use client';
import type { ReactNode } from 'react';
import { Surface, Text, type Space } from '@shapeshift/core';

/** A labeled block for layout demos, drawn with the theme's own Surface and Text. */
export function Tile({ children, padding = 'sm', grow }: { children: ReactNode; padding?: Space; grow?: boolean }) {
  return (
    <div style={grow ? { flexGrow: 1 } : undefined}>
      <Surface variant="raised" padding={padding}>
        <Text variant="label" size="sm">
          {children}
        </Text>
      </Surface>
    </div>
  );
}

export const steps: Space[] = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
