# @shiftshape/theme-material

Material 3 Expressive theme for [Shiftshape](../../README.md). Google Material 3 with the Expressive additions: spring motion, shape morphing and a color scheme generated from the accent.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-material
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-material/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { material } from '@shiftshape/theme-material';

export function App() {
  return (
    <ThemeProvider theme={material} style={{ minHeight: '100vh' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Roboto Flex (OFL), bundled via @fontsource-variable/roboto-flex.
- Material-only options: `expressiveness="baseline"` (default `'expressive'`) and `density` (`'auto'` default, `'compact'`, `'touch'`). `'touch'` is the full M3 size; `'compact'` is 12dp shorter fields, lists, tables and toolbars, and 32px sidebar rows; `'auto'` picks touch on touch screens. `accent` must be a hex string.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=material` to see this theme.

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Material Design is a trademark of Google LLC.
