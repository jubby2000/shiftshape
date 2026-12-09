# @shapeshift/theme-linear

Linear theme for [Shapeshift](../../README.md). The Linear app: dark-first, dense, low-contrast 1 px borders and very fast motion.

A theme supplies the implementation of every `@shapeshift/core` component. Your app code does not change when you switch themes.

## Install

This package is a workspace package of the Shapeshift repository and is not published to npm yet. Add it to a workspace app with the version `*`:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-linear": "*" }
```

Next.js apps also need `transpilePackages: ['@shapeshift/core', '@shapeshift/theme-linear']` in `next.config.mjs`, because the packages ship TypeScript source.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shapeshift/theme-linear/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shapeshift/core';
import { linear } from '@shapeshift/theme-linear';

export function App() {
  return (
    <ThemeProvider theme={linear} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Inter with optical sizes (OFL), bundled. Berkeley Mono is not redistributable and is not bundled.
- Neutrals are generated from a base color and a contrast value. The accent only drives accent roles.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=linear` to see this theme.
