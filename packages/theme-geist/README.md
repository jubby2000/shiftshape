# @shiftshape/theme-geist

Geist theme for [Shiftshape](../../README.md). Vercel Geist: precise monochrome, gray 100 to 1000 scale, material surfaces.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-geist
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-geist/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { geist } from '@shiftshape/theme-geist';

export function App() {
  return (
    <ThemeProvider theme={geist} style={{ minHeight: '100vh' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: Geist Sans and Geist Mono (OFL), bundled.
- The accent re-derives the blue role. The primary button stays black and white.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=geist` to see this theme.

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Geist and Vercel are trademarks of Vercel Inc.
