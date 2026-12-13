# Theme authoring brief

Read this whole file before writing code. It is the bar every theme is judged against.

## The goal

Shiftshape is a React component library. Apps import components from `@shiftshape/core`.
A theme package (`@shiftshape/theme-*`) supplies the real implementation of every component.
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
- Toasts: `toastQueue` from `@shiftshape/core` holds them; `ToastRegion` renders it with
  RAC `UNSTABLE_ToastRegion`.

## File ownership

Work in `/Users/jacob/.kiro/crew/workspace/shiftshape`. Several agents work in this tree at
the same time, so touch **only the files your task names**. Never run `npm install`,
`git` commands, `npm run build`, or restart the dev server. You may add new files under
your theme's `src/lib/` if your task says you own it, or under `src/lib/<group>-*.ts`
otherwise.

A dev server is already running at http://localhost:4317 (also http://127.0.0.1:4317). Catalog URLs:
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
2. `curl -s -o /dev/null -w '%{http_code}' 'http://127.0.0.1:4317/<Component>?theme=<id>'`
   returns 200 for each component you built.
3. Every component in your groups is registered in your group file.

## Report

List per component: what it is modeled on, the source of its key numbers, and anything
you could not match. Then any contract gaps. Keep it short.

## Layout and context (added later; every new theme must do this)

- The contract also has **Surface, Text, Heading** (group `layout`). Read `docs/LAYOUT-CONTEXT.md`.
- `src/styles/layout.css` (or tokens.css) must define on the theme root:
  `--ss-space-{3xs,2xs,xs,sm,md,lg,xl,2xl,3xl}`, `--ss-radius-{sm,md,lg,xl,full}`,
  `--ss-container-{sm,md,lg,xl}`, `--ss-column-{xs,sm,md,lg,xl}`, `--ss-border-color`,
  `--ss-border-width`, `--ss-form-gap`, and `--ss-actions-justify` if not flex-end.
  Take the numbers from the system's published spacing / radius / breakpoint scales.
- Surface: `base` is a plain background (no padding, no card look); `raised`, `sunken`,
  `floating` are the system's card, well and overlay surfaces. Every Surface and Card sets
  `--ss-surface-radius` and `--ss-surface-padding` on its root, and a nested surface with no
  radius prop uses `max(var(--ss-radius-sm), calc(parent radius - parent padding))`
  (see packages/theme-glass/src/lib/layout-concentric.ts for the parity trick).
- Text / Heading map to the system's own type ramp exactly.
- Core already applies context defaults (gaps, heading groups, action rows, compact sizes in
  Toolbar/Table, Surface padding by depth). Do not fight them in theme CSS.
- Reference implementations to read for structure: packages/theme-material (tokens via a
  JS `Root`), packages/theme-brutal (plain CSS tokens). Don't copy their look.
- Test screens: `/LayoutRules`, `/Mail`, `/Workspace` must look like a real product built
  with your system.

## Shared hooks (added later; every theme must do this)

- Status colors: set `--ss-tone-neutral`, `--ss-tone-accent`, `--ss-tone-positive`,
  `--ss-tone-warning` and `--ss-tone-critical` on the root, the same colors as
  your Text tones. Core's composites (Stat, Timeline, FileField) and Table
  `rowTone` read them.
- Card: the header element gets `data-ss-card-head`; `headerAction` goes in a
  child with `data-ss-card-action`. Core CSS lays the pair out.
- Button `href`: render React Aria's `Link` with the same classes plus
  `data-ss-link-button` (core removes the underline). `isPending` does not apply.
- Table: each `Row` gets `href={rowHref?.(row)}` and
  `data-ss-row-tone={rowTone?.(row)}`. Core tints the row and leaves hover and
  selection to you.
- EmptyState `size="sm"`: a smaller icon, title and padding for use inside a
  card, panel or table.
- TextField and SearchField `inputRef`: pass it to the real `Input` or
  `TextArea` (use `mergeRefs` from `react-aria` if you keep your own ref).
- Icons: also draw `upload`, `sun`, `moon`, `arrowUp` and `arrowDown`.
- Public tokens for app UI: `--ss-text-muted`, `--ss-surface-raised`, `--ss-code-bg`
  and `--ss-font-mono`. Apps read them for custom UI; CodeBlock uses the last two.
- Badge `variant="subtle"`: core wraps the badge in `[data-ss-badge='subtle']`
  (display: contents). Restyle your badge inside it one step quieter.
- List rows: pass `href={it.href}` to the item, and mark the trailing slot
  `data-ss-list-trailing` (core gives it a gap).
- Button: pass `aria-expanded`, `aria-controls`, `aria-describedby` and `ref` to
  the real element. Alert: render the title element only when there is a title.

## Touch and phones (added later; every theme must do this)

- Core sets `--ss-touch` on the root: `1` when controls should be touch-sized
  (density `'touch'`, or `'auto'` on a `pointer: coarse` screen), else `0`.
  Size controls from it, for example `min-height: calc(32px + 12px * var(--ss-touch))`.
  At `0` every value must equal your desktop size. Do not use `@media (pointer: coarse)`
  for sizes, or `density` stops working.
- At `1`, every tap target is at least 44px tall, and 44px wide when it is
  icon-only: buttons, fields, checkbox/radio/switch rows, menu and list options,
  nav and sidebar rows, tabs, pagination cells, table rows, tag and close buttons.
  Keep a small visual with a transparent `::before`/`::after` hit area.
- Nothing may be visible only on hover. Under `@media (hover: none)` show sort
  arrows, row checkboxes, steppers and row actions.
- Under 600px: the table wrapper scrolls sideways, Dialog is at most
  `100vw - 32px` wide and `100dvh - 32px` tall with a scrolling body, side Sheets
  are at most `100vw - 16px`. Core caps popovers, menus and listboxes at
  `100vw - 16px` and trims long Pagination to first, current and last page,
  so render Pagination as `nav[aria-label=Pagination]` with `Page n` buttons.
- Core also stops iOS from zooming into fields (16px text on touch) and removes
  the grey tap flash.
- Bottom nav: AppShell's `bottomNav` pins a TabBar under the content and writes
  its height to `--ss-bottom-inset` on the theme root. Add it to the bottom
  offset of your bottom toast placements (`bottom: calc(16px + var(--ss-bottom-inset, 0px))`).
  TabBar pads its bottom with `env(safe-area-inset-bottom, 0px)` for the iPhone
  home bar, with its background reaching the screen edge.
- Test at 390×844 with `?density=touch`: `/Mail`, `/Table`, `/Pagination`,
  `/TagGroup` and `/Dialog` must not scroll sideways.

## Fidelity sources per theme

- **geist** (Vercel Geist): https://vercel.com/geist (introduction, colors, typography,
  materials, components pages). Geist Sans / Geist Mono are installed
  (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono`). Gray scale gray-100..1000
  and blue/red/amber/green/teal/purple/pink scales in light and dark, the "material" surface
  levels, 6px/8px/12px radii, focus ring, button sizes (small 32, medium 40, large 48).
  The look is precise monochrome, not generic shadcn.
- **fluent** (Microsoft Fluent 2): https://fluent2.microsoft.design and the Fluent UI React v9
  source on GitHub (`microsoft/fluentui`, packages/tokens: global + alias tokens, brand ramp
  from a key color, typography ramp Caption 2..Display, spacing, corner radius 0/2/4/6/8/12,
  shadow2..shadow64, stroke widths, curves/durations). Font: 'Segoe UI Variable',
  'Segoe UI', system-ui (Segoe is not redistributable; do not bundle). Windows 11 materials:
  Mica and Acrylic for floating surfaces (acrylic = blur + luminosity + noise tint).
- **carbon** (IBM Carbon v11): https://carbondesignsystem.com and `carbon-design-system/carbon`
  on GitHub (packages/themes: White / g10 / g90 / g100; map light -> White or g10, dark ->
  g100 or g90 and say which; packages/type: productive and expressive type sets; layout:
  2x grid, spacing 01..13; motion: productive/expressive curves). IBM Plex Sans / Mono are
  installed (`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`; import the weights you
  use in tokens.css). Square corners, 1px/2px focus borders, field bottom borders.
- **polaris** (Shopify Polaris): https://polaris.shopify.com (tokens: color, space, border,
  shadow, font, motion) and `Shopify/polaris` on GitHub (polaris-tokens). Inter is installed.
  Admin look: bevelled buttons with inset shadows, 8-12px radii, card shadows, subdued
  surfaces, compact density.
- **linear** (Linear app): no public token set. Build from careful measurement of real
  Linear screenshots (fetch from linear.app marketing pages, their changelog and docs images),
  plus Linear's published blog posts on their redesign (LCH-based theme generation from base
  + accent + contrast). Dark-first, dense 13px UI, Inter (installed as
  `@fontsource-variable/inter`), subtle 1px borders, 6px radii, very fast motion. Say in
  comments which numbers are measured.
