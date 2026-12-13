'use client';
import type { ReactNode } from 'react';
import { DocPage } from '../DocsParts';

const h1 = 'mb-2 text-3xl font-semibold tracking-tight';
const h2 = 'mb-3 mt-12 border-t border-neutral-200 pt-8 text-xl font-semibold tracking-tight';
const h3 = 'mb-2 mt-5 text-sm font-semibold uppercase tracking-wider text-neutral-500';
const p = 'my-3';

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-neutral-100 px-1 font-mono text-[12.5px]">{children}</code>;
}

interface ThemeDoc {
  id: string;
  pkg: string;
  title: string;
  summary: ReactNode;
  sources: ReactNode[];
  fonts: ReactNode[];
  options: ReactNode[];
  deviations: ReactNode[];
}

const themes: ThemeDoc[] = [
  {
    id: 'material',
    pkg: '@shiftshape/theme-material',
    title: 'Material 3 Expressive',
    summary: (
      <>
        Google&apos;s Material 3 with the Expressive additions: spring motion, shape morphing, wavy progress and a loading indicator that morphs
        between shapes. The whole color scheme is generated from the accent at runtime.
      </>
    ),
    sources: [
      <>material-components/material-web token files (sizes, shapes, state layers, elevations, type).</>,
      <>AndroidX Compose Material3 token sources for the Expressive tokens (motion scheme, shape keys, button groups, loading indicator).</>,
      <>m3.material.io for anatomy and behavior.</>,
      <>
        <Code>@material/material-color-utilities</Code> to build the tonal scheme from the accent. Springs are sampled into CSS{' '}
        <Code>linear()</Code> easings from the published stiffness and damping.
      </>,
      <>State layers (hover 8%, focus 10%, pressed 10%) and a ripple on press.</>,
    ],
    fonts: [
      <>Roboto Flex (variable) through <Code>@fontsource-variable/roboto-flex</Code>, licensed under the SIL Open Font License. Bundled and imported by <Code>styles.css</Code>.</>,
    ],
    options: [
      <><Code>accent</Code> is the seed of the scheme. It has to be a hex string.</>,
      <>
        <Code>expressiveness</Code>: <Code>&apos;expressive&apos;</Code> (default) or <Code>&apos;baseline&apos;</Code>, which uses the standard motion
        tokens and the flat progress bar.
      </>,
      <>
        <Code>density</Code>: <Code>&apos;auto&apos;</Code> (default) uses the full M3 sizes on touch screens and compact sizes with a mouse.{' '}
        <Code>&apos;compact&apos;</Code> takes M3 density step -3 (12dp shorter) for text fields, search bars, lists, accordions, tables and
        toolbars, and 32px sidebar rows as in Gmail and Drive. Filled fields with a label stop at 52px, the MDC minimum. Buttons, chips,
        checkboxes, menus, dialogs and snackbars keep their size, as M3 asks. <Code>&apos;touch&apos;</Code> is the plain M3 spec.
      </>,
    ],
    deviations: [
      <>The loading indicator&apos;s shapes are 48-point radial approximations, not the exact RoundedPolygon curves. Its shape morph keeps running under reduced motion (only the rotation stops).</>,
      <>Springs are sampled at about 60 Hz into one <Code>linear()</Code> easing each, which is accurate enough for UI but not exact.</>,
      <>The ripple shows on pointer presses only. Keyboard activation shows the state layer without a ripple.</>,
      <>Non-hex accents (rgb(), hsl(), named colors) are not read and fall back to the default seed.</>,
      <>The drag handle on a bottom sheet is decorative. Swiping is RAC&apos;s own. There is no keyboard resize.</>,
      <>The rich tooltip&apos;s action can be reached with a pointer (the tooltip stays open while hovered) but not with the keyboard.</>,
    ],
  },
  {
    id: 'glass',
    pkg: '@shiftshape/theme-glass',
    title: 'Apple (id: glass)',
    summary: (
      <>
        Apple system controls for iOS and macOS, with two translucent materials. The package and theme id are <Code>glass</Code>, the display name is
        Apple. Spring motion, continuous (squircle) corners and Apple&apos;s type tracking are built in.
      </>
    ),
    sources: [
      <>Human Interface Guidelines (Color, Typography, Materials, Buttons) and UIKit / AppKit documentation for system colors and control sizes.</>,
      <>UIColor system colors and UI element colors, with the iOS 13 and later light and dark values (systemBlue #007AFF and #0A84FF).</>,
      <>SF Pro tracking table (17 px is -0.41, 13 px is -0.08, 11 px is +0.06).</>,
      <>WWDC23 &quot;Animate with springs&quot; for motion.</>,
      <>Liquid Glass: HIG Materials and the kube.io write-up on refraction with SVG displacement maps.</>,
      <>Measurements from real screenshots where Apple publishes no numbers. Those are marked as approximate in the CSS headers.</>,
    ],
    fonts: [
      <>
        The stack is <Code>-apple-system, BlinkMacSystemFont, &apos;SF Pro Text&apos;, &apos;Inter Variable&apos;, system-ui</Code>. SF Pro is not bundled and not
        redistributable. It renders on Apple devices through the system font.
      </>,
      <>Inter (variable, SIL Open Font License, <Code>@fontsource-variable/inter</Code>) is bundled as the stand-in on other platforms. Its letterforms differ from SF Pro.</>,
    ],
    options: [
      <><Code>glass</Code>: <Code>&apos;frosted&apos;</Code> (default, iOS 7 to 18 blur plus saturation) or <Code>&apos;liquid&apos;</Code> (iOS 26 Liquid Glass).</>,
      <><Code>platform</Code>: <Code>&apos;auto&apos;</Code> (iOS on touch screens, macOS otherwise), <Code>&apos;ios&apos;</Code> or <Code>&apos;macos&apos;</Code>. It changes control sizes, spacing, radii and the default toast placement.</>,
      <><Code>transparency</Code>: follows the OS by default. Use <Code>&apos;full&apos;</Code> to force glass, or <Code>&apos;reduced&apos;</Code> to force opaque materials.</>,
    ],
    deviations: [
      <>Apple publishes no CSS or blur values. Material tints, blur radii and shadows are measured approximations of UIBlurEffect on iOS 17 (about 20 to 30 px blur, 180% saturation).</>,
      <>Liquid Glass refraction needs <Code>backdrop-filter: url(#filter)</Code>, which only Chromium supports. Safari and Firefox get the tint and rim highlight without refraction.</>,
      <>The OTP field keeps its caret at the end: there is no editing in the middle of the code.</>,
      <>Uncontrolled table sorting compares accessor values as numbers or strings. Pass <Code>sortDescriptor</Code> and <Code>onSortChange</Code> to sort anything richer.</>,
      <>Dark mode lifts a custom accent slightly. The default systemBlue goes to #0A84FF, but other accents only get a similar lightening.</>,
    ],
  },
  {
    id: 'brutal',
    pkg: '@shiftshape/theme-brutal',
    title: 'Brutal',
    summary: (
      <>
        Neo-brutalism in the style of good product teams (Gumroad, Figma&apos;s playful pages): thick ink borders, hard offset shadows, flat saturated fills, no
        blur, no gradients and no rounding. Pressing a control moves it into its own shadow. Motion is instant or stepped.
      </>
    ),
    sources: [
      <>There is no official system. The design is a coherent set of its own: a 4 px grid, borders of 2, 3 and 4 px, and one shadow scale (2, 3, 4, 6, 8 and 12 px).</>,
      <>The accent is rotated around the OKLCH hue wheel at fixed lightness and chroma to give five companion colors. Positive, warning and critical keep their semantic hues.</>,
    ],
    fonts: [
      <>Space Grotesk (variable) and JetBrains Mono (variable) through <Code>@fontsource-variable</Code>, both under the SIL Open Font License. Bundled.</>,
    ],
    options: [
      <><Code>accent</Code> (default #FFE14D) drives the fills and the five companion colors. Text on it flips between black and white.</>,
      <><Code>colorScheme</Code>: dark is a designed inversion. Ink becomes cream, paper becomes warm near-black, and borders and shadows become cream.</>,
    ],
    deviations: [
      <>Because there is no reference system, &quot;fidelity&quot; means internal consistency. The theme is a design of its own, not a copy.</>,
      <>Bottom sheet detents only bound the height. There is no drag to snap.</>,
      <>The progress bar draws ten fixed segments as an overlay, while the fill itself stays exact.</>,
      <>The context menu opens on the <Code>contextmenu</Code> event. iOS Safari has no such event, so long-press is not wired.</>,
      <>Slider ticks stop at 101 steps.</>,
    ],
  },
  {
    id: 'geist',
    pkg: '@shiftshape/theme-geist',
    title: 'Geist',
    summary: (
      <>
        Vercel&apos;s Geist design system: precise monochrome, the gray 100 to 1000 scale, a few saturated hues, the &quot;material&quot; surface presets and
        a clear focus ring. The primary button stays black and white, as it does on vercel.com.
      </>
    ),
    sources: [
      <>vercel.com/geist: colors, materials, typography and components pages.</>,
      <>Values read from the site&apos;s own stylesheet: the <Code>--ds-*</Code> HSL values, shadows, focus ring and spacing. The tokens file lists the date they were fetched.</>,
    ],
    fonts: [
      <>Geist Sans and Geist Mono (variable) through <Code>@fontsource-variable/geist</Code> and <Code>@fontsource-variable/geist-mono</Code>, SIL Open Font License. Bundled.</>,
    ],
    options: [
      <><Code>accent</Code> (default #0070F3) re-derives the blue scale. It is used for the focus ring, links, selected controls and slider fill.</>,
    ],
    deviations: [
      <>Geist publishes no pages for the calendar, date pickers, color picker, number field, OTP field or tag field. They reuse the Input chrome, and selection uses the monochrome gray-1000 inversion that the primary button uses.</>,
      <>Button heights are 32, 40 and 48 px. The site&apos;s stylesheet has 32, 36 and 40, and the 32, 40, 48 set from the design brief was kept.</>,
      <>Bottom sheet detents only bound the height. There is no drag to snap.</>,
      <>The OTP field has no per-cell caret and no mid-string editing.</>,
    ],
  },
  {
    id: 'fluent',
    pkg: '@shiftshape/theme-fluent',
    title: 'Fluent 2',
    summary: (
      <>
        Microsoft Fluent 2 as used in Fluent UI React v9 and Windows 11: the brand ramp, neutral alias tokens, the type ramp, strokes, shadows and the Mica and
        Acrylic materials for floating surfaces.
      </>
    ),
    sources: [
      <>microsoft/fluentui <Code>packages/tokens</Code> (MIT): border radius, stroke widths, spacing, durations, curves, fonts, typography styles and shadows.</>,
      <>The 16-step brand ramp is generated from the accent with the Fluent theme designer algorithm.</>,
      <>Mica and Acrylic values come from microsoft-ui-xaml (CommonStyles and the Acrylic brush resources). Guidance: fluent2.microsoft.design.</>,
    ],
    fonts: [
      <>
        Segoe UI Variable (Text, Display and Small optical sizes) is not redistributable and is <strong>not bundled</strong>. It renders on Windows 11. Elsewhere
        the stack falls back to the system UI font (<Code>system-ui</Code>, San Francisco, Roboto).
      </>,
      <>Monospace is Consolas or Cascadia Mono when installed, then the system monospace.</>,
    ],
    options: [
      <><Code>accent</Code> (default #0F6CBD) generates the whole brand ramp and every alias color, in light and dark.</>,
      <><Code>transparency</Code>: Acrylic is used when it is <Code>&apos;full&apos;</Code>, or <Code>&apos;system&apos;</Code> and the OS allows it. Otherwise floating surfaces use an opaque fallback.</>,
    ],
    deviations: [
      <>A browser cannot sample the desktop wallpaper. Mica is its flat base color, and Acrylic blurs only what is behind the element inside the page.</>,
      <>The brand ramp keeps only the sRGB part of the CSSWG color conversion code (no P3, ProPhoto or Rec.2020), and the color parser reads hex, rgb() and hsl() only.</>,
      <>Avatars use 8 colors instead of the 30 palettes in v9, so some names that differ in Fluent UI share a color.</>,
      <>The bottom sheet handle is decorative. Escape closes it and there is no keyboard resize.</>,
      <>Date pickers mark &quot;today&quot; using the Gregorian calendar only.</>,
    ],
  },
  {
    id: 'carbon',
    pkg: '@shiftshape/theme-carbon',
    title: 'Carbon',
    summary: (
      <>
        IBM Carbon Design System v11: square corners, 1 px and 2 px focus borders, field bottom borders, the productive type set and the 2x grid spacing scale.
        Carbon&apos;s Layer mechanism is used for nested surfaces.
      </>
    ),
    sources: [
      <>carbon-design-system/carbon: <Code>packages/themes</Code> (White and Gray 100 tokens), <Code>packages/type</Code>, <Code>packages/layout</Code> and <Code>packages/motion</Code>.</>,
      <>carbondesignsystem.com for the 2x grid, breakpoints and component pages.</>,
      <>Token names mirror Carbon&apos;s CSS custom properties (<Code>--cds-*</Code>), so Carbon documentation translates directly.</>,
    ],
    fonts: [
      <>IBM Plex Sans (300, 400, 600) and IBM Plex Mono (400, 600) through <Code>@fontsource</Code>, SIL Open Font License. Bundled.</>,
    ],
    options: [
      <><Code>accent</Code> (default #0F62FE) replaces blue-60 everywhere Carbon uses it (primary button, links, focus, interactive borders). The neighboring blue steps are derived in OKLCH from deltas measured on the Carbon ramp.</>,
      <><Code>colorScheme</Code>: light is the White theme and dark is Gray 100. Gray 10 and Gray 90 are not offered.</>,
    ],
    deviations: [
      <>The type ramp is the productive set (<Code>body-compact</Code> is bodyShort, <Code>body</Code> is bodyLong). Carbon&apos;s expressive type set is not used.</>,
      <>Carbon has no bottom sheet, so a bottom <Code>Sheet</Code> is an adaptation and its detents only bound the height.</>,
      <>The number box next to a slider strips non-numeric characters before parsing, so percent and unit formats display correctly but are typed as plain numbers.</>,
      <>A date range picker leaves no room for the in-box error icon at the width Carbon specifies. It relies on the outline and the message.</>,
      <>Date pickers mark &quot;today&quot; using the Gregorian calendar only.</>,
      <>The OTP field has no per-cell caret and no mid-string editing.</>,
    ],
  },
  {
    id: 'polaris',
    pkg: '@shiftshape/theme-polaris',
    title: 'Polaris',
    summary: (
      <>
        Shopify Polaris, the admin look: bevelled buttons with inset shadows, 8 to 12 px radii, card shadows, subdued surfaces and compact density.
        Token names are the real Polaris ones with a <Code>--p-</Code> prefix.
      </>
    ),
    sources: [
      <>Shopify/polaris <Code>polaris-tokens</Code>: colors, base theme files (border, breakpoints, font, height, motion, shadow, space, text, width) and the dark theme.</>,
      <>Shopify/polaris <Code>polaris-react</Code> component sources (Button, Checkbox, RadioButton, RangeSlider, ButtonGroup, Card, ShadowBevel, Spinner), with numbers cited per rule.</>,
      <>polaris.shopify.com design pages for color, space, shape, typography and motion.</>,
    ],
    fonts: [
      <>Inter (variable, SIL Open Font License, <Code>@fontsource-variable/inter</Code>), which is also Polaris&apos; own typeface. Bundled.</>,
    ],
    options: [
      <><Code>accent</Code> (default #303030, Polaris&apos; near-black brand fill) replaces the brand fill: primary buttons, checked checkboxes, radios and switches, and the slider fill. Hover is 0.1 darker in OKLCH lightness.</>,
      <>In dark mode Polaris&apos; brand fill is white. A neutral accent goes to white and a colored one is lifted to at least 0.72 lightness.</>,
    ],
    deviations: [
      <>Polaris ships a partial dark theme (about 40 tokens). The rest of the dark values are derived from the ramps: neutrals and brand follow Polaris, and semantic tones are derived, not official.</>,
      <>Polaris&apos; Pagination is a previous and next pair, so <Code>siblingCount</Code> is ignored and no page numbers are shown.</>,
      <>Polaris&apos; Popover has no arrow, so <Code>showArrow</Code> is accepted and ignored.</>,
      <>Polaris&apos; Sheet is a fixed side panel, so bottom detents only bound the height.</>,
      <>Avatar colors are picked by hashing the name, not by Polaris&apos; own customer identity choice.</>,
      <>The OTP field has no per-cell caret and no mid-string editing.</>,
    ],
  },
  {
    id: 'linear',
    pkg: '@shiftshape/theme-linear',
    title: 'Linear',
    summary: (
      <>
        The Linear app: dark-first, dense (13 px UI text), 1 px low-contrast borders, 6 px radii and very fast motion. Neutrals are generated from a base color and
        a contrast value, as in Linear&apos;s own theme system.
      </>
    ),
    sources: [
      <>Linear has no public token set. Numbers marked <Code>[measured]</Code> in the CSS were read from the CSS that linear.app ships (the marketing site uses the app&apos;s tokens).</>,
      <>Numbers marked <Code>[post]</Code> come from Linear&apos;s post &quot;How we redesigned the Linear UI (part II)&quot;: LCH-based themes from base, accent and contrast, and Inter Display for headings.</>,
      <>Numbers marked <Code>[estimate]</Code> are readings of screenshots and not published. They are collected in one place to adjust.</>,
    ],
    fonts: [
      <>Inter (variable, SIL Open Font License) with the optical size axis (<Code>@fontsource-variable/inter/opsz.css</Code>), so large text uses Inter Display.</>,
      <>Berkeley Mono, Linear&apos;s monospace, is not redistributable and is <strong>not bundled</strong>. Code falls back to the system monospace.</>,
    ],
    options: [
      <><Code>accent</Code> (default #5E6AD2) is expanded into accent roles with relative color syntax, so any CSS color works. Neutrals do not take the accent.</>,
    ],
    deviations: [
      <>The 6 px control radius is an estimate. Linear&apos;s marketing buttons use 4 px and the app looks like 6.</>,
      <>Scaling by contrast is a plain linear stretch of the lightness gaps, not Linear&apos;s real function, which is not published.</>,
      <>Bottom sheet detents only bound the height. There is no drag to snap.</>,
      <>The OTP field has no per-cell caret and no mid-string editing.</>,
    ],
  },
];

export default function ThemesDoc() {
  return (
    <DocPage>
      <h1 className={h1}>Themes</h1>
      <p className={p}>
        Each theme imitates a real design system from published sources. These notes say where the numbers came from, which fonts it uses and whether
        they are bundled, which <Code>ThemeProvider</Code> options it reads, and where it is known to differ from the real thing. They are collected from
        the comments in each theme&apos;s source.
      </p>
      <ul className="my-3 list-disc pl-6">
        {themes.map((t) => (
          <li key={t.id} className="my-1">
            <a className="underline" href={`#${t.id}`}>{t.title}</a> (<Code>{t.id}</Code>)
          </li>
        ))}
      </ul>

      <h2 className={h2} id="licensing">Fonts and licensing</h2>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          Roboto Flex (Material), Inter (Apple stand-in, Polaris, Linear), Geist and Geist Mono (Geist), IBM Plex Sans and Mono (Carbon), Space Grotesk and
          JetBrains Mono (Brutal) are open fonts under the SIL Open Font License, and the themes install them from <Code>@fontsource</Code> packages. Check
          each package&apos;s license file before redistributing a build.
        </li>
        <li className="my-1">
          SF Pro (Apple), Segoe UI Variable (Fluent) and Berkeley Mono (Linear) are <strong>not bundled</strong>. They are named first in the font stacks, so they
          appear where the user has them (SF Pro on Apple devices, Segoe on Windows 11) and a system font or stand-in is used elsewhere.
        </li>
        <li className="my-1">
          The design systems, names and logos belong to their owners. The themes are independent re-implementations that read published tokens and are not
          affiliated with or endorsed by Google, Apple, Vercel, Microsoft, IBM, Shopify or Linear. Check the license of each upstream token source before
          you ship a product that closely copies one of these systems.
        </li>
      </ul>

      {themes.map((t) => (
        <section key={t.id}>
          <h2 className={h2} id={t.id}>{t.title}</h2>
          <p className={p}>
            <Code>{t.id}</Code> · <Code>{`import { ${t.id} } from '${t.pkg}'`}</Code>
          </p>
          <p className={p}>{t.summary}</p>

          <h3 className={h3}>Based on</h3>
          <ul className="my-2 list-disc pl-6">
            {t.sources.map((s, i) => (
              <li key={i} className="my-1">{s}</li>
            ))}
          </ul>

          <h3 className={h3}>Fonts</h3>
          <ul className="my-2 list-disc pl-6">
            {t.fonts.map((s, i) => (
              <li key={i} className="my-1">{s}</li>
            ))}
          </ul>

          <h3 className={h3}>Options</h3>
          <ul className="my-2 list-disc pl-6">
            {t.options.map((s, i) => (
              <li key={i} className="my-1">{s}</li>
            ))}
          </ul>

          <h3 className={h3}>Known deviations</h3>
          <ul className="my-2 list-disc pl-6">
            {t.deviations.map((s, i) => (
              <li key={i} className="my-1">{s}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className={`${p} mt-10`}>
        Things every theme shares: a bottom <Code>Sheet</Code> never snaps to detents by dragging, <Code>OtpField</Code> edits at the end of the value only,
        and <Code>Slider</Code> skips tick marks beyond 101 steps. For writing your own, see <a className="underline" href="./ThemeAuthoring">Theme authoring</a>.
      </p>
    </DocPage>
  );
}
