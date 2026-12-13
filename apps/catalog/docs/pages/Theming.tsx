'use client';
import type { ReactNode } from 'react';
import { CodeBlock, DocPage } from '../DocsParts';

const h1 = 'mb-2 text-3xl font-semibold tracking-tight';
const h2 = 'mb-3 mt-10 text-xl font-semibold tracking-tight';
const h3 = 'mb-2 mt-6 text-base font-semibold';
const p = 'my-3';
const th = 'px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-neutral-500';
const td = 'border-t border-neutral-100 px-3 py-2 align-top';

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-neutral-100 px-1 font-mono text-[12.5px]">{children}</code>;
}
function Block({ code, label }: { code: string; label?: string }) {
  return (
    <div className="my-4">
      <CodeBlock code={code} label={label} />
    </div>
  );
}
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-neutral-200">
      <table className="w-full border-collapse text-[13px]">
        <thead className="bg-neutral-50">
          <tr>
            {head.map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={td}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const provider = `import { ThemeProvider } from '@shiftshape/core';
import { glass } from '@shiftshape/theme-glass';

<ThemeProvider
  theme={glass}
  colorScheme="dark"        // 'light' | 'dark' | 'system' (default 'system')
  accent="#FF2D55"          // any CSS color; default is theme.defaultAccent
  glass="liquid"            // Apple only: 'frosted' (default) | 'liquid'
  platform="ios"            // Apple only: 'auto' (default) | 'ios' | 'macos'
  transparency="reduced"    // 'system' (default) | 'full' | 'reduced'
  density="touch"           // 'auto' (default) | 'compact' | 'touch'
>
  {children}
</ThemeProvider>`;

const material = `import { ThemeProvider } from '@shiftshape/core';
import { material } from '@shiftshape/theme-material';

// Material only: 'expressive' (default) or 'baseline'.
<ThemeProvider theme={material} accent="#6750A4" expressiveness="baseline">
  {children}
</ThemeProvider>`;

const hooks = `import { useTheme, useThemeOptions } from '@shiftshape/core';

function Debug() {
  const theme = useTheme();           // the Theme object: id, name, icons, components...
  const options = useThemeOptions();  // all options with defaults filled in
  return <code>{theme.id} / {options.colorScheme} / {options.accent}</code>;
}`;

const icons = `import { Button, Icon, IconButton, iconNames } from '@shiftshape/core';

<Button iconStart={<Icon name="add" />}>New project</Button>
<IconButton aria-label="Settings" icon={<Icon name="settings" size={20} />} />

// Every name in the set:
iconNames.map((name) => <Icon key={name} name={name} />);`;

const toasts = `import { Button, ToastRegion, ThemeProvider, toast } from '@shiftshape/core';

// 1. Render one region inside the provider (the placement is optional).
<ThemeProvider theme={theme}>
  <App />
  <ToastRegion placement="bottom end" />
</ThemeProvider>

// 2. Call toast() from anywhere (event handlers, async code).
<Button
  onPress={() =>
    toast({
      title: '3 conversations deleted',
      description: 'They stay in Trash for 30 days.',
      tone: 'neutral',
      action: { label: 'Undo', onPress: () => restore() },
    })
  }
>
  Delete
</Button>

toast({ title: 'Saved', tone: 'positive' });          // closes after 5 seconds
toast({ title: 'Offline', tone: 'warning', timeout: 0 }); // stays until dismissed`;

export default function ThemingDoc() {
  return (
    <DocPage>
      <h1 className={h1}>Theming</h1>
      <p className={p}>
        A theme is a value you pass to <Code>ThemeProvider</Code>. The provider also takes a few options that every theme receives.
        Each theme reads the options that make sense for the system it imitates and ignores the rest, so an option never breaks
        another theme.
      </p>
      <Block code={provider} label="tsx" />

      <h2 className={h2}>ThemeProvider options</h2>
      <Table
        head={['Option', 'Values', 'Default', 'What it does']}
        rows={[
          [<Code key="t">theme</Code>, 'Theme', 'required', 'The theme object, for example material from @shiftshape/theme-material.'],
          [<Code key="s">colorScheme</Code>, "'light' | 'dark' | 'system'", "'system'", "Sets the root's CSS color-scheme. With 'system' it follows prefers-color-scheme. Themes write colors with light-dark(), so both schemes are always defined."],
          [<Code key="a">accent</Code>, 'any CSS color', "theme's defaultAccent", 'The brand color. Every theme derives its palette from it. How far it reaches differs, see below.'],
          [<Code key="g">glass</Code>, "'frosted' | 'liquid'", "'frosted'", 'Apple theme only. The translucent material style.'],
          [<Code key="pl">platform</Code>, "'auto' | 'ios' | 'macos'", "'auto'", 'Apple theme only. Control metrics.'],
          [<Code key="e">expressiveness</Code>, "'baseline' | 'expressive'", "'expressive'", 'Material theme only. Which Material 3 flavor.'],
          [<Code key="d">density</Code>, "'auto' | 'compact' | 'touch'", "'auto'", "Control sizes, in every theme. 'touch' makes every tap target at least 44px (Material: the full M3 size, Apple: iOS metrics), 'compact' keeps the desktop size, 'auto' picks touch on touch screens and compact with a mouse. Theme CSS reads it as --ss-touch (1 or 0)."],
          [<Code key="tr">transparency</Code>, "'system' | 'full' | 'reduced'", "'system'", "Translucent materials. 'system' follows the OS Reduce transparency setting, 'full' always shows glass, 'reduced' always uses opaque fallbacks."],
          [<Code key="pa">paint</Code>, 'boolean', 'true', "Paint the theme's page background and text color on the root."],
          [<Code key="st">style</Code>, 'CSSProperties', 'none', 'Inline style for the root div, e.g. minHeight.'],
        ]}
      />
      <p className={p}>
        The options are written to the root as attributes (<Code>data-ss-scheme</Code>, <Code>data-ss-glass</Code>,{' '}
        <Code>data-ss-platform</Code>, <Code>data-ss-expressiveness</Code>, <Code>data-ss-transparency</Code>, <Code>data-ss-density</Code>) and as{' '}
        <Code>--ss-accent</Code>, so theme CSS can react to them.
      </p>
      <p className={p}>
        The root is a <Code>div</Code> painted with the theme's <Code>--ss-page-bg</Code> and <Code>--ss-page-fg</Code>.
        Give it <Code>minHeight: '100vh'</Code> through <Code>style</Code> so it covers the screen, or turn painting off
        with <Code>paint={'{false}'}</Code> when the provider wraps only part of a page.
      </p>

      <h3 className={h3}>colorScheme</h3>
      <p className={p}>
        All eight themes have a light and a dark version. Material, Apple, Geist, Fluent, Carbon, Polaris and Linear generate or
        switch their palette with <Code>light-dark()</Code>. Brutal inverts on purpose: ink becomes cream and paper becomes warm
        near-black, and the hard shadows turn cream so they still read. Carbon maps light to its White theme and dark to Gray 100.
      </p>

      <h3 className={h3}>accent</h3>
      <Table
        head={['Theme', 'Default accent', 'What the accent controls']}
        rows={[
          ['material', '#6750A4', 'Seed for a full Material 3 tonal scheme (all --md-sys-color roles, light and dark). Must be a hex string (#rgb or #rrggbb), other formats fall back to the default seed.'],
          ['glass (Apple)', '#007AFF', 'Tint, selection, focus ring and filled buttons, like the system accent color. Dark mode lifts it slightly, as systemBlue goes to #0A84FF.'],
          ['brutal', '#FFE14D', 'The fill color. Five companion colors are the accent rotated around the OKLCH hue wheel, so a new accent gives a new palette. Text on the accent flips between black and white.'],
          ['geist', '#0070F3', 'The Geist blue role: focus ring, links, selected controls, slider fill. The scale is re-derived from it. The primary button stays black and white, as on vercel.com.'],
          ['fluent', '#0F6CBD', 'A 16-step brand ramp generated with the Fluent theme designer algorithm. Every alias color token is built from the ramp.'],
          ['carbon', '#0F62FE', 'Replaces blue-60 (interactive, primary button, links, focus). Neighboring steps are derived in OKLCH. The default reproduces Carbon blue.'],
          ['polaris', '#303030', "Replaces Polaris' brand fill: primary buttons, checked checkboxes, radios and switches, slider fill. Neutral accents turn white in dark mode."],
          ['linear', '#5E6AD2', 'Accent roles (selection, focus, primary actions). Neutrals are generated separately and do not take the accent, as in Linear.'],
        ]}
      />

      <h3 className={h3}>glass, platform, transparency (Apple)</h3>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          <Code>glass=&quot;frosted&quot;</Code> is the iOS 7 to 18 material: a strong blur with boosted saturation, a light tint and a hairline edge.{' '}
          <Code>glass=&quot;liquid&quot;</Code> is iOS 26 Liquid Glass: edge refraction through an SVG displacement map, a specular rim and a very light tint.
          Refraction needs <Code>backdrop-filter: url()</Code>, which only Chromium browsers support. Other browsers show the glass without refraction.
        </li>
        <li className="my-1">
          <Code>platform=&quot;ios&quot;</Code> uses 44 px touch targets and 17 px body text. <Code>&quot;macos&quot;</Code> uses smaller, denser controls (a push button
          is about 22 px tall). <Code>&quot;auto&quot;</Code> picks iOS on touch screens (<Code>pointer: coarse</Code>) and macOS otherwise. This also changes spacing, radii and the default
          toast placement.
        </li>
        <li className="my-1">
          <Code>transparency</Code> decides whether glass blurs the content behind it or draws an opaque material. Many headless and some desktop
          browsers report reduced transparency, so glass can look opaque until you set <Code>&quot;full&quot;</Code>.
        </li>
      </ul>

      <h3 className={h3}>expressiveness (Material)</h3>
      <p className={p}>
        <Code>&quot;expressive&quot;</Code> is Material 3 Expressive: spring-based motion, shape morphing and the wavy progress indicators. <Code>&quot;baseline&quot;</Code> is
        flatter and calmer: it uses the baseline motion tokens and draws the flat progress bar.
      </p>
      <Block code={material} label="tsx" />

      <h3 className={h3}>transparency in other themes</h3>
      <p className={p}>
        Fluent also reads <Code>transparency</Code>: Mica and acrylic surfaces (blur, luminosity tint and noise) are used when it is{' '}
        <Code>&quot;full&quot;</Code>, or <Code>&quot;system&quot;</Code> and the OS allows transparency. Other themes ignore it.{' '}
        <Code>glass</Code>, <Code>platform</Code> and <Code>expressiveness</Code> are ignored by every theme except the one named above.
      </p>

      <h3 className={h3}>Reading the options in your code</h3>
      <Block code={hooks} label="tsx" />

      <h2 className={h2}>The eight themes</h2>
      <Table
        head={['id', 'Name', 'Import', 'Styles']}
        rows={[
          [<Code key="1">material</Code>, 'Material 3 Expressive', <Code key="a">{"import { material } from '@shiftshape/theme-material'"}</Code>, <Code key="b">@shiftshape/theme-material/styles.css</Code>],
          [<Code key="2">glass</Code>, 'Apple', <Code key="a">{"import { glass } from '@shiftshape/theme-glass'"}</Code>, <Code key="b">@shiftshape/theme-glass/styles.css</Code>],
          [<Code key="3">brutal</Code>, 'Brutal', <Code key="a">{"import { brutal } from '@shiftshape/theme-brutal'"}</Code>, <Code key="b">@shiftshape/theme-brutal/styles.css</Code>],
          [<Code key="4">geist</Code>, 'Geist', <Code key="a">{"import { geist } from '@shiftshape/theme-geist'"}</Code>, <Code key="b">@shiftshape/theme-geist/styles.css</Code>],
          [<Code key="5">fluent</Code>, 'Fluent 2', <Code key="a">{"import { fluent } from '@shiftshape/theme-fluent'"}</Code>, <Code key="b">@shiftshape/theme-fluent/styles.css</Code>],
          [<Code key="6">carbon</Code>, 'Carbon', <Code key="a">{"import { carbon } from '@shiftshape/theme-carbon'"}</Code>, <Code key="b">@shiftshape/theme-carbon/styles.css</Code>],
          [<Code key="7">polaris</Code>, 'Polaris', <Code key="a">{"import { polaris } from '@shiftshape/theme-polaris'"}</Code>, <Code key="b">@shiftshape/theme-polaris/styles.css</Code>],
          [<Code key="8">linear</Code>, 'Linear', <Code key="a">{"import { linear } from '@shiftshape/theme-linear'"}</Code>, <Code key="b">@shiftshape/theme-linear/styles.css</Code>],
        ]}
      />
      <p className={p}>
        Note that the Apple theme has the id and export name <Code>glass</Code>. Its <Code>name</Code> is &quot;Apple&quot;. The{' '}
        <a className="underline" href="./Themes">Themes page</a> describes each one.
      </p>

      <h2 className={h2}>Icons</h2>
      <p className={p}>
        Every theme ships the same 34 icons, drawn in its own style: Material Symbols geometry, SF Symbols-like strokes for Apple, chunky
        square-capped strokes for Brutal, and so on. Use <Code>Icon</Code> to show the active theme&apos;s version. The names are in the{' '}
        <Code>iconNames</Code> array and the <Code>IconName</Code> type. <Code>size</Code> is in px. If a theme lacks an icon, an empty
        placeholder of the same size renders.
      </p>
      <p className={p}>
        <Code>iconNames</Code>: add, close, check, chevronDown, chevronUp, chevronStart, chevronEnd, search, calendar, clock, menu, more,
        settings, home, person, heart, star, share, trash, edit, info, warning, error, success, mail, folder, file, bell, bold, italic,
        underline, copy, download, filter. <Code>chevronStart</Code> and <Code>chevronEnd</Code> follow the reading direction.
      </p>
      <Block code={icons} label="tsx" />
      <p className={p}>
        Props that take an icon (<Code>iconStart</Code>, <Code>icon</Code>, <Code>leading</Code>) accept any React node, so you can also
        pass your own SVG.
      </p>

      <h2 className={h2}>Toasts</h2>
      <p className={p}>
        <Code>toast(options)</Code> adds a message to one app-wide queue and returns its id. <Code>ToastRegion</Code> renders that queue in
        the theme&apos;s style, so render it once, inside <Code>ThemeProvider</Code>. At most three toasts are visible at a time.
      </p>
      <Table
        head={['Option', 'Type', 'Notes']}
        rows={[
          [<Code key="1">title</Code>, 'string', 'Required.'],
          [<Code key="2">description</Code>, 'string', 'Optional second line.'],
          [<Code key="3">tone</Code>, "'neutral' | 'accent' | 'positive' | 'warning' | 'critical'", 'Color role and icon.'],
          [<Code key="4">action</Code>, '{ label, onPress }', 'One button, for example Undo.'],
          [<Code key="5">timeout</Code>, 'number (ms)', 'Default 5000. 0 keeps the toast until the user dismisses it.'],
        ]}
      />
      <Block code={toasts} label="tsx" />
      <p className={p}>
        <Code>ToastRegion</Code> takes one prop, <Code>placement</Code>: <Code>&apos;top&apos;</Code>, <Code>&apos;bottom&apos;</Code>,{' '}
        <Code>&apos;top end&apos;</Code> or <Code>&apos;bottom end&apos;</Code> (&quot;end&quot; is the right edge in left-to-right text). If you omit it, each theme uses
        its own convention: bottom end for Brutal, Carbon, Fluent, Geist and Linear, bottom (centered) for Material and Polaris, and top
        for Apple on iOS or top end on macOS.
      </p>
    </DocPage>
  );
}
