# @shiftshape/theme-brutal

Brutal theme for [Shiftshape](../../README.md). Neo-brutalism: thick ink borders, hard offset shadows, flat fills, stepped motion.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-brutal
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-brutal/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { brutal } from '@shiftshape/theme-brutal';

export function App() {
  return (
    <ThemeProvider theme={brutal} style={{ minHeight: '100vh' }}>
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
