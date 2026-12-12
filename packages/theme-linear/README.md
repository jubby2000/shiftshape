# @shiftshape/theme-linear

Linear theme for [Shiftshape](../../README.md). The Linear app: dark-first, dense, low-contrast 1 px borders and very fast motion.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-linear
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-linear/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { linear } from '@shiftshape/theme-linear';

export function App() {
  return (
    <ThemeProvider theme={linear} style={{ minHeight: '100vh' }}>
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

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Linear is a trademark of Linear Orbit, Inc.
