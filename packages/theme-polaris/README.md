# @shapeshift/theme-polaris

Polaris theme for [Shapeshift](../../README.md). Shopify Polaris admin look: bevelled buttons, card shadows and compact density.

A theme supplies the implementation of every `@shapeshift/core` component. Your app code does not change when you switch themes.

## Install

This package is a workspace package of the Shapeshift repository and is not published to npm yet. Add it to a workspace app with the version `*`:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-polaris": "*" }
```

Next.js apps also need `transpilePackages: ['@shapeshift/core', '@shapeshift/theme-polaris']` in `next.config.mjs`, because the packages ship TypeScript source.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shapeshift/theme-polaris/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shapeshift/core';
import { polaris } from '@shapeshift/theme-polaris';

export function App() {
  return (
    <ThemeProvider theme={polaris} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Inter (OFL), bundled.
- The default accent is Polaris near-black (#303030). The accent replaces the brand fill.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=polaris` to see this theme.
