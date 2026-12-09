# @shapeshift/theme-brutal

Brutal theme for [Shapeshift](../../README.md). Neo-brutalism: thick ink borders, hard offset shadows, flat fills, stepped motion.

A theme supplies the implementation of every `@shapeshift/core` component. Your app code does not change when you switch themes.

## Install

This package is a workspace package of the Shapeshift repository and is not published to npm yet. Add it to a workspace app with the version `*`:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-brutal": "*" }
```

Next.js apps also need `transpilePackages: ['@shapeshift/core', '@shapeshift/theme-brutal']` in `next.config.mjs`, because the packages ship TypeScript source.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shapeshift/theme-brutal/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shapeshift/core';
import { brutal } from '@shapeshift/theme-brutal';

export function App() {
  return (
    <ThemeProvider theme={brutal} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Space Grotesk and JetBrains Mono (OFL), bundled.
- The accent drives five companion colors. Dark mode is a designed inversion.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=brutal` to see this theme.
