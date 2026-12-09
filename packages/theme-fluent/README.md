# @shapeshift/theme-fluent

Fluent 2 theme for [Shapeshift](../../README.md). Microsoft Fluent 2 with a generated brand ramp and Mica and Acrylic materials.

A theme supplies the implementation of every `@shapeshift/core` component. Your app code does not change when you switch themes.

## Install

This package is a workspace package of the Shapeshift repository and is not published to npm yet. Add it to a workspace app with the version `*`:

```json
"dependencies": { "@shapeshift/core": "*", "@shapeshift/theme-fluent": "*" }
```

Next.js apps also need `transpilePackages: ['@shapeshift/core', '@shapeshift/theme-fluent']` in `next.config.mjs`, because the packages ship TypeScript source.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shapeshift/theme-fluent/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shapeshift/core';
import { fluent } from '@shapeshift/theme-fluent';

export function App() {
  return (
    <ThemeProvider theme={fluent} style={{ minHeight: '100vh', background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Segoe UI Variable is not redistributable and is not bundled. It renders on Windows 11, and the stack falls back to the system font elsewhere.
- Reads `transparency`: Acrylic is used when it is `'full'`, or `'system'` and the OS allows transparency.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=fluent` to see this theme.
