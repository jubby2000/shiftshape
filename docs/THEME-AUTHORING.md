# Theme authoring brief

Read this whole file before writing code. It is the bar every theme is judged against.

## The goal

Shapeshift is a React component library. Apps import components from `@shapeshift/core`.
A theme package (`@shapeshift/theme-*`) supplies the real implementation of every component.
Switching the theme must make the app feel like a different product, with different
structure, shape, density, type and motion, while app code stays the same.

The owner's main complaint about the first draft: **it looked AI-made**. Generic rounded
boxes, a white tint plus blur called "glass", Tailwind default colors, the same shadow
everywhere. Each theme must look like the real system it imitates, close enough that a
designer who knows that system would not spot it at a glance.

## What "the real thing" means here

Every value comes from a source, not a guess.

- **Material 3 Expressive** (`theme-material`). Use Google's published token values:
  - `material-components/material-web` on GitHub: `tokens/versions/*/sass/_md-comp-*.scss`
    and `_md-sys-*.scss` have exact sizes, shapes, state-layer opacities, elevations, type.
  - AndroidX Compose Material3 source (`compose/material3/material3/src/commonMain/.../tokens/`)
    has the newer **Expressive** tokens: `MotionSchemeKeyTokens`, `ShapeKeyTokens`,
    button groups, shape morphing, loading indicator, the split button, and so on.
  - m3.material.io pages (fetch them; some need the raw text) for anatomy and behavior.
  - Color: generate the scheme from the accent with `@material/material-color-utilities`
    (`themeFromSourceColor` or `SchemeTonalSpot`/`SchemeExpressive` + `DynamicColor`) inside
    the theme's `Root`, and write every `--md-sys-color-*` role as a CSS variable.
  - Expressive motion is spring-based. Model springs with CSS `linear()` easing curves
    generated from the published stiffness and damping (write a small helper that samples
    the spring and emits `linear(...)`), not with `ease-out`.
  - State layers: hover 8%, focus 10%, pressed 10%, dragged 16%, on a pseudo-element in
    the content color. Ripple on press.
  - Font: Roboto Flex (bundled via `@fontsource-variable/roboto-flex`). Use the M3 type
    scale exactly (size, line height, tracking, weight).

- **Apple** (`theme-glass`). Match iOS / macOS system controls from the
  Human Interface Guidelines plus measured values from real screenshots.
  - Two glass modes via `data-ss-glass`:
    - `frosted` (default): the iOS 7-18 material. Strong blur (about 20-30 px) **plus
      saturation boost** (about 180%), a slightly tinted fill, and a hairline edge. Light and
      dark versions of the thin / regular / thick / chrome materials.
    - `liquid`: iOS 26 Liquid Glass. Edge refraction with an SVG `feDisplacementMap`
      filter used through `backdrop-filter: url(#id)` (Chromium only; fall back to frosted
      elsewhere using `@supports` or a feature check), a specular rim highlight, very light
      tint, shape-aware. Put the shared SVG `<filter>` defs in the theme's `Root`.
      References: https://kube.io/blog/liquid-glass-css-svg/ and
      https://github.com/Meapri/liquid-glass-web (read, do not copy code wholesale).
  - Platform metrics via `data-ss-platform`: `ios`, `macos`, and `auto`
    (`@media (pointer: coarse)` picks iOS, otherwise macOS). macOS controls are smaller
    and denser (for example a regular push button is about 22 px tall with a 13 px label);
    iOS uses 44 px minimum hit targets and 17 px body text.
  - System colors exactly (systemBlue #007AFF light / #0A84FF dark, systemGray ramps,
    label / secondaryLabel / tertiaryLabel / separator with their real alpha values,
    grouped backgrounds #F2F2F7 / #000 and so on).
  - Continuous corners (squircle): use `corner-shape: superellipse(...)` where supported,
    with border-radius fallback.
  - Font: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter Variable", system-ui`.
    Apple's tracking varies by size (for example 17 px is about -0.41 px); apply it.
  - Motion: Apple springs (for example a response of about 0.35 s with damping near 0.8 to
    1.0 for most controls). Again use `linear()` springs.

- **Brutal** (`theme-brutal`). Neo-brutalism as done by good product teams (Gumroad,
  Figma's playful marketing pages): thick black 2-3 px borders, hard offset shadows,
  flat saturated fills, no blur, no gradients, chunky type (Space Grotesk; JetBrains Mono
  for labels and numbers), instant or stepped motion (`steps()`), press = element drops
  into its shadow. Strong, consistent grid. Dark scheme inverts with care, not just a
  black background.

## Architecture rules

- Behavior comes from `react-aria-components` (RAC, v1.23). Always build on the RAC part
  for the job. Never hand-roll focus management, keyboard handling or ARIA.
- The prop API is `packages/core/src/contract.ts`. Implement it exactly. Do not add props.
  If the contract is truly missing something, write it under "Contract gaps" in your report.
- Styling is **plain CSS** in the theme package, not Tailwind. Scope every rule under
  `[data-ss-theme='<id>']`. Prefix classes with the theme id (`.material-button`,
  `.glass-switch`, `.brutal-card`). Style states from RAC data attributes
  (`[data-pressed]`, `[data-hovered]`, `[data-focus-visible]`, `[data-selected]`,
  `[data-disabled]`, `[data-entering]`, `[data-exiting]`, `[data-placement]` and so on).
- Light and dark. The root carries `color-scheme` (`light`, `dark`, or `light dark` for
  system), so write colors with `light-dark(a, b)`. Both schemes must look right.
- The accent arrives as `--ss-accent` on the root. Derive from it; never hard-code a
  brand color in a component.
- Every theme's `tokens.css` must define on its root:
  `--ss-page-bg`, `--ss-page-fg` (the app background and text color), and
  `--ss-font-display`. The catalog uses these.
- Reduced motion: wrap animations so `@media (prefers-reduced-motion: reduce)` cuts them
  to an opacity fade or nothing. Do not add a prop for it.
- Overlays (Popover, Modal) portal into the themed root automatically (core sets up a
  portal host), so CSS variables still apply inside them.
- Icons: every name in `iconNames` (core `theme.tsx`) gets a component in `src/icons.tsx`,
  drawn in the system's style: Material Symbols Rounded geometry for Material (24 px grid,
  2 px strokes optically, filled variants), SF Symbols-like strokes for Apple (draw your own;
  do not copy SF Symbols paths), chunky 2.5 px square-capped strokes for Brutal.
- Toasts: `toastQueue` from `@shapeshift/core` holds them; `ToastRegion` renders it with
  RAC `UNSTABLE_ToastRegion`.

## File ownership

Work in `/Users/jacob/.kiro/crew/workspace/shapeshift`. Several agents work in this tree at
the same time, so touch **only the files your task names**. Never run `npm install`,
`git` commands, `npm run build`, or restart the dev server. You may add new files under
your theme's `src/lib/` if your task says you own it, or under `src/lib/<group>-*.ts`
otherwise.

A dev server is already running at http://127.0.0.1:3000. Catalog URLs:
`/<Component>?theme=<material|glass|brutal>&scheme=<light|dark>&glass=<frosted|liquid>&platform=<ios|macos>&bg=<none|sonoma|sunset|content>`.
You can `curl` a page to confirm it renders without a server error. Do **not** use the
browser tool: it is shared with other agents. You SHOULD look at your work: take headless
screenshots with Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` or the
Chrome for Testing build under `~/.kiro/crew/browser-harness/chromium/`) using your OWN
`--user-data-dir` under `$KIROCREW_SCRATCH`, then read the PNG. Compare against real reference
screenshots you fetch from the web. Check light, dark, and (Apple) iOS, macOS, frosted, liquid.

Note: headless Chrome and some user machines report `prefers-reduced-transparency: reduce`.
Glass must fall back to an opaque material there (that is correct), so to judge glass you need
to emulate `no-preference` (for example via the DevTools protocol `Emulation.setEmulatedMedia`).

## Reuse the foundation

Before writing a component, read your theme's `src/lib/` and `src/styles/tokens.css` and use
what is there (Material: ripple/state layer, spring, scheme, loading indicator. Apple:
`useGlass`, `spring`, `--gl-ios` platform math, metrics. Brutal: `lib/parts.tsx` and the
`.brutal-label/.brutal-description/.brutal-error` field classes). Do not fork them. If you
need a new shared helper, add it as a new file under `src/lib/` named for your group.

## Checks before you report

1. `npx tsc --noEmit -p apps/catalog` shows no errors in your files (ignore other files;
   other agents are mid-edit).
2. `curl -s -o /dev/null -w '%{http_code}' 'http://127.0.0.1:3000/<Component>?theme=<id>'`
   returns 200 for each component you built.
3. Every component in your groups is registered in your group file.

## Report

List per component: what it is modeled on, the source of its key numbers, and anything
you could not match. Then any contract gaps. Keep it short.
