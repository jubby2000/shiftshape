'use client';
import { useState } from 'react';
import { ColorSchemeToggle, Masthead, Surface, Text, ThemeProvider, useTheme } from '@shiftshape/core';
import { Section } from './Section';

type Scheme = 'light' | 'dark' | 'system';

/** A nested provider so the demo can flip its own scheme without touching the catalog. */
function Preview({ scheme, children }: { scheme: Scheme; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <ThemeProvider theme={theme} colorScheme={scheme} style={{ borderRadius: 12, overflow: 'hidden' }}>
      {children}
    </ThemeProvider>
  );
}

export default function ColorSchemeToggleDemo() {
  const [a, setA] = useState<Scheme>('light');
  const [b, setB] = useState<Scheme>('system');
  return (
    <>
      <Section title="Button" note="One icon button. Flips between light and dark; 'system' resolves to what the OS shows now.">
        <Preview scheme={a}>
          <Surface variant="raised" padding="md">
            <div className="flex items-center gap-3">
              <ColorSchemeToggle value={a} onChange={setA} />
              <Text tone="muted">colorScheme = {a}</Text>
            </div>
          </Surface>
        </Preview>
      </Section>
      <Section title="Segmented" note="Light, Dark and Auto (follow the OS)">
        <Preview scheme={b}>
          <Surface variant="raised" padding="md">
            <div className="flex items-center gap-3">
              <ColorSchemeToggle variant="segmented" value={b} onChange={setB} />
              <Text tone="muted">colorScheme = {b}</Text>
            </div>
          </Surface>
        </Preview>
      </Section>
      <Section title="In context" note="In a masthead's actions" layout="block">
        <Preview scheme={a}>
          <Masthead title="Orbit" actions={<ColorSchemeToggle value={a} onChange={setA} />} />
        </Preview>
      </Section>
    </>
  );
}
