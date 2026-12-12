# @shiftshape/theme-carbon

Carbon theme for [Shiftshape](../../README.md). IBM Carbon v11: square corners, field bottom borders, White (light) and Gray 100 (dark) themes.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-carbon
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-carbon/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { carbon } from '@shiftshape/theme-carbon';

export function App() {
  return (
    <ThemeProvider theme={carbon} style={{ minHeight: '100vh' }}>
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

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Carbon and IBM are trademarks of International Business Machines Corporation.
