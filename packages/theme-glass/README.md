# @shiftshape/theme-glass

Apple (id `glass`) theme for [Shiftshape](../../README.md). Apple system controls for iOS and macOS with frosted and Liquid Glass materials.

A theme supplies the implementation of every `@shiftshape/core` component. Your app code does not change when you switch themes.

## Install

```sh
npm install @shiftshape/core @shiftshape/theme-glass
```

Peer dependencies: `react` and `react-dom` 19 or later. The package ships ES modules with type declarations (`dist/`) and its CSS as plain files, so any bundler that handles CSS imports works (Next.js, Vite). No `transpilePackages` needed.

## Use

```tsx
// Import the stylesheet once. It also loads the theme's font and core's layout rules.
import '@shiftshape/theme-glass/styles.css';
import { ThemeProvider, Column, Heading, Button } from '@shiftshape/core';
import { glass } from '@shiftshape/theme-glass';

export function App() {
  return (
    <ThemeProvider theme={glass} style={{ minHeight: '100vh' }}>
      <Column>
        <Heading level={1}>Hello</Heading>
        <Button>Continue</Button>
      </Column>
    </ThemeProvider>
  );
}
```

## Notes

- Fonts: SF Pro is not bundled (it renders on Apple devices). Inter (OFL) is bundled as the stand-in.
- Apple-only options: `glass` (`'frosted'` | `'liquid'`), `platform` (`'auto'` | `'ios'` | `'macos'`) and `transparency`. Liquid Glass refraction needs a Chromium browser.
- Every theme option and how this theme reads it: [Theming](../../apps/catalog/docs/pages/Theming.tsx).
- Sources, fonts and known deviations from the real system: [Themes](../../apps/catalog/docs/pages/Themes.tsx).

In the running catalog (`npm run dev` in the repo root, then http://127.0.0.1:4317) open any page with `?theme=glass` to see this theme.

## Trademarks

This theme is an independent recreation of a public design system's look. Shiftshape is not affiliated with, endorsed by or sponsored by its owner. Apple, iOS and macOS are trademarks of Apple Inc. No Apple fonts or images are included.
