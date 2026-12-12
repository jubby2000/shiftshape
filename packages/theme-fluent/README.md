# @shiftshape/theme-fluent

Fluent 2 theme for [Shiftshape](../../README.md). Microsoft Fluent 2 with a generated brand ramp and Mica and Acrylic materials.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-fluent
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-fluent/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { fluent } from '@shiftshape/theme-fluent';

export function App() {
  return (
    <ThemeProvider theme={fluent} style={{ minHeight: '100vh' }}>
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

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Fluent and Microsoft are trademarks of Microsoft Corporation.
