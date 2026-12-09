# @shapeshift/theme-carbon

Carbon theme for [Shapeshift](../../README.md). IBM Carbon v11: square corners, field bottom borders, White (light) and Gray 100 (dark) themes.

A theme supplies the implementation of every `@shapeshift/core` component. Your app code does not change when you switch themes.

## Install

This package is a workspace package of the Shapeshift repository and is not published to npm yet. Add it to a workspace app with the version `*`:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-carbon": "*" }
```

Next.js apps also need `transpilePackages: ['@shapeshift/core', '@shapeshift/theme-carbon']` in `next.config.mjs`, because the packages ship TypeScript source.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shapeshift/theme-carbon/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shapeshift/core';
import { carbon } from '@shapeshift/theme-carbon';

export function App() {
  return (
    <ThemeProvider theme={carbon} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: IBM Plex Sans and Mono (OFL), bundled.
- The accent replaces Carbon blue-60 and the neighboring blue steps are derived from it.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=carbon` to see this theme.
