# @shapeshift/core

The component contract and runtime of [Shapeshift](../../README.md), a themeable React component library.

Core defines the props of about 60 components (Button, TextField, Table, Dialog, ...), the layout primitives (Box, Row, Column, Grid, Container, Spacer), `ThemeProvider`, `Icon`, `toast()`, and the layout-context rules. It contains no visual implementation. A theme package such as `@shapeshift/theme-material` supplies that, so switching the theme changes the structure, shape, motion and type of the whole app while your code stays the same.

## Install

Not published to npm yet. In this repository it is an npm workspace package:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-material": "*" }
```

Peer dependencies: `react` and `react-dom` 19 or later. Components are built on `react-aria-components`.

## Use

```tsx
import '@shapeshift/theme-material/styles.css';   // each theme ships its own stylesheet
import { ThemeProvider, Column, Heading, TextField, Button, toast } from '@shapeshift/core';
import { material } from '@shapeshift/theme-material';

export function App() {
  return (
    <ThemeProvider theme={material} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Sign in</Heading>
        <TextField label="Email" type="email" />
        <Button onPress={() => toast({ title: 'Welcome back', tone: 'positive' })}>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

`core/layout.css` is imported by every theme's `styles.css`. You do not need to import it yourself.

## What is exported

- Components: every name in `ComponentPropsMap` (see `src/contract.ts`), plus `Box`, `Row`, `Column`, `Grid`, `Container`, `Spacer`.
- Theming: `ThemeProvider`, `defineTheme`, `useTheme`, `useThemeOptions`, `Icon`, `iconNames`, and the `Theme`, `ThemeOptions` and `ThemeComponents` types.
- Feedback: `toast()`, `toastQueue`.
- Layout context: `useLayout`, `LayoutRegion`.
- Types for every component's props, and shared types (`Space`, `Radius`, `Tone`, `Item`, ...).

## Docs

The catalog documents all of this (run `npm run dev` in the repo root, then open http://127.0.0.1:4317):

- [Getting started](../../apps/catalog/docs/pages/GettingStarted.tsx)
- [Theming](../../apps/catalog/docs/pages/Theming.tsx)
- [Layout guide](../../apps/catalog/docs/pages/LayoutGuide.tsx)
- [Theme authoring](../../apps/catalog/docs/pages/ThemeAuthoring.tsx)
- [Themes](../../apps/catalog/docs/pages/Themes.tsx)

Props tables are generated from the JSDoc in `src/contract.ts` and `src/layout.tsx` by `scripts/gen-docs.mjs`.
