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

const scaffold = `# From the repository root. Arguments: id, display name, default accent, then font packages.
python3 scripts/scaffold-theme.py paper "Paper" "#2F5D50" @fontsource-variable/source-serif-4

npm install        # links the new workspace package`;

const tree = `packages/theme-paper/
  package.json              name @shiftshape/theme-paper, exports "." and "./styles.css"
  src/
    index.ts                defineTheme({ id, name, defaultAccent, icons, components })
    icons.tsx               one component per icon name
    groups/                 TSX: actions, selection, text-input, pickers, overlays,
                            feedback, navigation, data-display, layout
    styles/                 CSS: tokens.css plus one file per group
    styles.css              imports fonts, core layout.css, tokens.css and the group styles
    lib/                    shared helpers (you add files here)`;

const indexTs = `import { defineTheme } from '@shiftshape/core';
import { icons } from './icons';
import { actions } from './groups/actions';
import { selection } from './groups/selection';
// ...the other groups

export const paper = defineTheme({
  id: 'paper',            // written to data-ss-theme; scopes all your CSS
  name: 'Paper',
  defaultAccent: '#2F5D50',
  icons,                  // Partial<Record<IconName, ComponentType<{ size?: number }>>>
  components: { ...actions, ...selection /* , ... */ },
  // Root: optional wrapper, see below
});`;

const button = `'use client';
import { Button as RACButton } from 'react-aria-components';
import type { ThemeComponents } from '@shiftshape/core';

export const actions: Partial<ThemeComponents> = {
  Button({ children, variant = 'primary', tone = 'accent', size = 'md', iconStart, iconEnd,
           isDisabled, isPending, isFullWidth, type = 'button', onPress, 'aria-label': ariaLabel }) {
    return (
      <RACButton
        className="paper-button"
        data-variant={variant}
        data-tone={tone}
        data-size={size}
        data-full={isFullWidth || undefined}
        isDisabled={isDisabled}
        isPending={isPending}
        type={type}
        onPress={onPress}
        aria-label={ariaLabel}
      >
        {iconStart}
        <span className="paper-button__label">{children}</span>
        {iconEnd}
      </RACButton>
    );
  },
};`;

const buttonCss = `/* styles/actions.css */
[data-ss-theme='paper'] .paper-button {
  height: 40px;
  padding-inline: 16px;
  border-radius: var(--ss-radius-md);
  background: var(--paper-accent);
  color: var(--paper-on-accent);
  transition: transform 120ms ease-out;
}
[data-ss-theme='paper'] .paper-button[data-hovered] { filter: brightness(1.05); }
[data-ss-theme='paper'] .paper-button[data-pressed] { transform: translateY(1px); }
[data-ss-theme='paper'] .paper-button[data-focus-visible] { outline: 2px solid var(--paper-focus); outline-offset: 2px; }
[data-ss-theme='paper'] .paper-button[data-disabled] { opacity: 0.4; }

@media (prefers-reduced-motion: reduce) {
  [data-ss-theme='paper'] .paper-button { transition: none; }
}`;

const tokens = `/* styles/tokens.css */
[data-ss-theme='paper'] {
  /* The accent arrives from ThemeProvider. Derive from it, never hard-code a brand color. */
  --paper-accent: var(--ss-accent);
  --paper-on-accent: light-dark(#fff, #14201c);
  --paper-focus: color-mix(in srgb, var(--ss-accent) 70%, white);

  /* Required by the catalog and the docs */
  --ss-page-bg: light-dark(#faf7f0, #16130f);
  --ss-page-fg: light-dark(#26231d, #ece6d8);
  --ss-font-display: 'Source Serif 4 Variable', Georgia, serif;
}`;

const layoutCss = `/* styles/layout.css */
[data-ss-theme='paper'] {
  --ss-space-3xs: 2px;  --ss-space-2xs: 4px;  --ss-space-xs: 8px;   --ss-space-sm: 12px;  --ss-space-md: 16px;
  --ss-space-lg: 24px;  --ss-space-xl: 32px;  --ss-space-2xl: 48px; --ss-space-3xl: 64px;

  --ss-radius-sm: 2px;  --ss-radius-md: 4px;  --ss-radius-lg: 6px;  --ss-radius-xl: 10px;  --ss-radius-full: 9999px;

  --ss-container-sm: 640px;  --ss-container-md: 840px;  --ss-container-lg: 1080px;  --ss-container-xl: 1320px;
  --ss-column-xs: 140px;  --ss-column-sm: 200px;  --ss-column-md: 260px;  --ss-column-lg: 320px;  --ss-column-xl: 400px;

  --ss-border-color: light-dark(#d9d2c0, #3a342a);
  --ss-border-width: 1px;
  --ss-form-gap: var(--ss-space-md);
  /* --ss-actions-justify: flex-end;   (only set it to change the side) */
}`;

const surfaceTs = `// groups/layout.tsx
import type { CSSProperties } from 'react';
import { radius, space, type ThemeComponents } from '@shiftshape/core';

export const layout: Partial<ThemeComponents> = {
  Surface({ children, variant = 'base', padding, radius: r, as: Tag = 'div', width, 'aria-label': ariaLabel }) {
    return (
      <Tag
        className="paper-surface"
        data-variant={variant}
        aria-label={ariaLabel}
        style={{
          ...(padding ? { padding: space(padding), '--ss-surface-padding': space(padding) } : null),
          ...(r ? { '--ss-surface-radius': radius(r) } : null),
          width: width === 'full' ? '100%' : width === 'fit' ? 'fit-content' : undefined,
        } as CSSProperties}
      >
        {children}
      </Tag>
    );
  },
  // Text and Heading map to your type ramp. Heading defaults: level 2; size from level (1 xl, 2 lg, 3 md, 4 sm, 5-6 xs).
};`;

const surfaceCss = `/* styles/layout.css (continued): a raised Surface, with concentric corners */
[data-ss-theme='paper'] .paper-surface[data-variant='raised'] {
  --ss-surface-radius: var(--ss-radius-lg);   /* default corner, unless the Surface sets it inline */
  --ss-surface-padding: var(--ss-space-lg);   /* default padding (core also passes depth-based padding) */
  border-radius: var(--ss-surface-radius);
  padding: var(--ss-surface-padding);
  background: light-dark(#fff, #1f1b15);
  border: var(--ss-border-width) solid var(--ss-border-color);
}
/* A surface inside a surface: outer corner minus outer padding, never below radius-sm. */
[data-ss-theme='paper'] .paper-surface[data-variant='raised'] .paper-surface[data-variant='raised'] {
  --ss-surface-radius: max(var(--ss-radius-sm), calc(var(--ss-radius-lg) - var(--ss-space-lg)));
}`;

const rootCode = `import { createElement, type ReactNode } from 'react';
import { defineTheme, type ThemeOptions } from '@shiftshape/core';

// Root renders inside the themed div, around the app and the portal host.
// Use it for CSS variables computed from options (a generated palette) or shared SVG defs.
function Root({ children, options }: { children: ReactNode; options: Required<ThemeOptions> }) {
  const vars = paletteFrom(options.accent);   // your function: { '--paper-accent-50': '#...', ... }
  return createElement('div', { style: { display: 'contents', ...vars } }, children);
}

export const paper = defineTheme({ id: 'paper', name: 'Paper', defaultAccent: '#2F5D50', icons, components, Root });`;

const iconsCode = `// icons.tsx
import type { Theme } from '@shiftshape/core';

const Add = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const icons: Theme['icons'] = { add: Add /* , close, check, ... one per name in iconNames */ };`;

const toastCode = `import { toastQueue, type ThemeComponents } from '@shiftshape/core';
import { UNSTABLE_ToastRegion as RACToastRegion, UNSTABLE_Toast as RACToast, UNSTABLE_ToastContent as RACToastContent } from 'react-aria-components';

// feedback.tsx: render the shared queue. Apps call toast(); you never create a second queue.
ToastRegion({ placement = 'bottom end' }) {
  return (
    <RACToastRegion queue={toastQueue} className="paper-toasts" data-placement={placement}>
      {({ toast }) => (
        <RACToast toast={toast} className="paper-toast" data-tone={toast.content.tone}>
          <RACToastContent>...title, description, action, close button...</RACToastContent>
        </RACToast>
      )}
    </RACToastRegion>
  );
}`;

const register = `// apps/catalog/package.json   add   "@shiftshape/theme-paper": "*"
// apps/catalog/next.config.mjs add   'paper' to the themes array (the catalog compiles theme source)
// apps/catalog/app/layout.tsx  add   import '@shiftshape/theme-paper/styles.css';
// apps/catalog/shell/Shell.tsx add   import { paper } ...; and put paper in the themes array`;

export default function ThemeAuthoringDoc() {
  return (
    <DocPage>
      <h1 className={h1}>Theme authoring</h1>
      <p className={p}>
        A theme is a package that implements every component in the contract with the same props, using whatever DOM, CSS and motion makes
        the app feel like a specific design system. Apps never see the inside, so a theme can change structure, not just color. This page
        shows how to write one from scratch.
      </p>
      <p className={p}>
        The bar is high. A theme should be close enough to the system it imitates that a designer who knows that system would not spot it
        at a glance. Generic rounded boxes, the same shadow everywhere and default framework colors read as machine-made.
      </p>

      <h2 className={h2}>1. Scaffold</h2>
      <p className={p}>
        <Code>scripts/scaffold-theme.py</Code> creates an empty package with a file for each component group, a CSS file for each group, and
        an <Code>index.ts</Code> that wires them together. Use a plain lowercase id that is also a valid JavaScript identifier (no hyphens),
        because the script exports a constant with that name.
      </p>
      <Block code={scaffold} label="shell" />
      <Block code={tree} label="layout" />
      <p className={p}>
        The groups and their components: actions (Button, IconButton, ToggleButton, Fab, SegmentedControl), selection (Switch, Checkbox,
        CheckboxGroup, RadioGroup, Slider), text-input (TextField, SearchField, NumberField, OtpField, TagField), pickers (Select, ComboBox,
        DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker), overlays (Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu,
        CommandPalette), feedback (ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState), navigation (Tabs, TabBar,
        Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link), data-display (Table, List, Tree, Card, Accordion, Avatar,
        AvatarGroup, Badge, TagGroup, Separator) and layout (Surface, Text, Heading).
      </p>

      <h2 className={h2}>2. The Theme object</h2>
      <Table
        head={['Field', 'Type', 'Meaning']}
        rows={[
          [<Code key="1">id</Code>, 'string', 'Unique id. Written to data-ss-theme on the root. All your CSS is scoped under it.'],
          [<Code key="2">name</Code>, 'string', 'Display name.'],
          [<Code key="3">defaultAccent</Code>, 'string', 'Any CSS color. Used when the app passes no accent.'],
          [<Code key="4">icons</Code>, 'Partial<Record<IconName, ComponentType<{ size?: number }>>>', 'One component per name in iconNames. Missing icons render an empty placeholder.'],
          [<Code key="5">components</Code>, 'Partial<ThemeComponents>', 'Your implementations. While you build, a missing component renders a dashed placeholder (data-ss-missing) instead of crashing.'],
          [<Code key="6">Root</Code>, 'ComponentType<{ children, options }>', 'Optional wrapper inside the themed div, around the app and the portal host. For computed CSS variables or shared SVG filter definitions.'],
        ]}
      />
      <Block code={indexTs} label="src/index.ts" />
      <p className={p}>
        <Code>ThemeComponents</Code> maps each component name to <Code>ComponentType&lt;ComponentPropsMap[Name]&gt;</Code>. TypeScript tells you
        when a prop or component is wrong. The props are documented on every component page and in <Code>packages/core/src/contract.ts</Code>.
      </p>
      <h3 className={h3}>Root</h3>
      <p className={p}>
        <Code>Root</Code> receives the resolved options (every field filled in). Material uses it to generate a full color scheme from the accent
        with <Code>@material/material-color-utilities</Code>, and Apple uses it to define the SVG filters for Liquid Glass. Write computed
        variables inline on a <Code>display: contents</Code> wrapper so they work in server rendering.
      </p>
      <Block code={rootCode} label="tsx" />

      <h2 className={h2}>3. The contract and react-aria-components</h2>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          <strong>Build on react-aria-components (RAC).</strong> Use the RAC part for the job (<Code>Button</Code>, <Code>Switch</Code>,{' '}
          <Code>Select</Code>, <Code>Popover</Code>...). Never hand-roll focus management, keyboard handling or ARIA.
        </li>
        <li className="my-1">
          <strong>Implement the props exactly.</strong> Do not add theme-only props. If the contract lacks something you need, that is a gap in the
          contract, so raise it rather than working around it.
        </li>
        <li className="my-1">
          <strong>Structure is yours.</strong> Render any DOM you like. A Material switch has an icon in its thumb, an Apple one does not.
        </li>
        <li className="my-1">
          <strong>No className or style props.</strong> The public components do not accept them. Apps arrange components with layout primitives.
        </li>
        <li className="my-1">
          <strong>Overlays portal into your themed root.</strong> Core sets up a portal host inside <Code>ThemeProvider</Code>, so popovers, menus and
          dialogs inherit your CSS variables. You do not need to do anything.
        </li>
        <li className="my-1">
          <strong>Add &apos;use client&apos;</strong> to files that use hooks or RAC components.
        </li>
        <li className="my-1">
          <strong>Honor the layout context.</strong> Core already applies gaps, heading groups, action rows and compact sizes. Do not fight them
          in your CSS. See the layout guide.
        </li>
      </ul>
      <Block code={button} label="groups/actions.tsx" />

      <h2 className={h2}>4. CSS</h2>
      <h3 className={h3}>Scoping and naming</h3>
      <p className={p}>
        Write plain CSS, not Tailwind. Scope every rule under <Code>[data-ss-theme=&apos;paper&apos;]</Code> and prefix class names with the theme id
        (<Code>.paper-button</Code>). That is what allows several themes on one page. Style states from the RAC data attributes:{' '}
        <Code>[data-pressed]</Code>, <Code>[data-hovered]</Code>, <Code>[data-focus-visible]</Code>, <Code>[data-selected]</Code>,{' '}
        <Code>[data-disabled]</Code>, <Code>[data-entering]</Code>, <Code>[data-exiting]</Code>, <Code>[data-placement]</Code> and so on.
      </p>
      <Block code={buttonCss} label="styles/actions.css" />

      <h3 className={h3}>Light and dark</h3>
      <p className={p}>
        The themed root carries <Code>color-scheme</Code> (<Code>light</Code>, <Code>dark</Code> or <Code>light dark</Code> for the system
        setting). Write colors as <Code>light-dark(a, b)</Code> so one rule serves both. Check both schemes. Dark is a design of its own, not an
        inversion of light.
      </p>

      <h3 className={h3}>The accent</h3>
      <p className={p}>
        The accent arrives as <Code>--ss-accent</Code> on the root. Derive your palette from it (<Code>color-mix()</Code>, relative color syntax,
        or a generated scheme in <Code>Root</Code>) and never hard-code a brand color in a component.
      </p>

      <h3 className={h3}>Required tokens</h3>
      <p className={p}>
        Define these on the theme root (in <Code>tokens.css</Code> or <Code>layout.css</Code>). Core and the catalog read them, and you take the
        values from the system&apos;s own published scales.
      </p>
      <Table
        head={['Variables', 'Used for']}
        rows={[
          [<Code key="1">--ss-page-bg, --ss-page-fg, --ss-font-display</Code>, 'The app background, its text color and the heading font. Apps paint the page with them.'],
          [<Code key="2">--ss-space-3xs .. --ss-space-3xl</Code>, 'The spacing steps (nine of them) for gap, padding and Spacer.'],
          [<Code key="3">--ss-radius-sm, md, lg, xl, full</Code>, 'The radius steps for Box and Surface.'],
          [<Code key="4">--ss-container-sm, md, lg, xl</Code>, 'Container max widths.'],
          [<Code key="5">--ss-column-xs, sm, md, lg, xl</Code>, 'Minimum column widths for Grid minColumnWidth.'],
          [<Code key="6">--ss-border-color, --ss-border-width</Code>, 'The hairline for Box border.'],
          [<Code key="7">--ss-form-gap</Code>, 'The gap between form fields (rule 6).'],
          [<Code key="8">--ss-actions-justify</Code>, 'Only if actions should not be flex-end in a surface.'],
          [<Code key="9">--ss-surface-radius, --ss-surface-padding</Code>, 'Set by every Surface and Card on its root. Used for concentric corners.'],
          [<Code key="10">--ss-tone-neutral, accent, positive, warning, critical</Code>, 'Status colors, the same as your Text tones. Core composites (Stat, Timeline, FileField) and Table rowTone use them.'],
          [<Code key="11">--ss-text-muted, --ss-surface-raised, --ss-code-bg, --ss-font-mono</Code>, 'Public tokens for app UI: muted text, a card background, a code background and the mono font. CodeBlock uses the last two.'],
        ]}
      />
      <p className={p}>
        Mark these in your markup so core can lay them out the same way in every theme: the Card header element gets{' '}
        <Code>data-ss-card-head</Code> and wraps <Code>headerAction</Code> in <Code>data-ss-card-action</Code>; a Button with{' '}
        <Code>href</Code> renders React Aria&apos;s <Code>Link</Code> with your button classes and <Code>data-ss-link-button</Code>; a
        Table row sets <Code>href</Code> and <Code>data-ss-row-tone</Code> from <Code>rowHref</Code> and <Code>rowTone</Code>.
      </p>
      <Block code={tokens} label="styles/tokens.css" />
      <Block code={layoutCss} label="styles/layout.css" />

      <h3 className={h3}>Surface, Text and Heading</h3>
      <p className={p}>
        <Code>Surface</Code> has four variants. <Code>base</Code> is a plain background with no padding and no card look. <Code>raised</Code>,{' '}
        <Code>sunken</Code> and <Code>floating</Code> are the system&apos;s card, well and overlay. Every Surface and Card sets{' '}
        <Code>--ss-surface-radius</Code> and <Code>--ss-surface-padding</Code> on its root. A surface nested inside another one that has no radius
        prop uses <Code>max(var(--ss-radius-sm), calc(parent radius - parent padding))</Code>, so the corners stay concentric.{' '}
        <Code>Text</Code> and <Code>Heading</Code> map to the system&apos;s own type ramp exactly.
      </p>
      <Block code={surfaceTs} label="groups/layout.tsx" />
      <Block code={surfaceCss} label="styles/layout.css" />

      <h3 className={h3}>Motion, reduced motion, reduced transparency</h3>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          Wrap animations so <Code>@media (prefers-reduced-motion: reduce)</Code> cuts them to an opacity fade or nothing. Do not add a prop for it.
        </li>
        <li className="my-1">
          Translucent materials need an opaque fallback when the user asks for reduced transparency. Read{' '}
          <Code>@media (prefers-reduced-transparency)</Code> and the <Code>data-ss-transparency</Code> attribute (&apos;system&apos;, &apos;full&apos;,
          &apos;reduced&apos;) from <Code>ThemeProvider</Code>, as the Apple and Fluent themes do. Headless browsers often report reduced transparency, so
          emulate &apos;no-preference&apos; to judge glass.
        </li>
        <li className="my-1">
          For spring motion, sample the spring and emit a CSS <Code>linear()</Code> easing from the published stiffness and damping, as the Material
          and Apple themes do in <Code>lib/spring.ts</Code>.
        </li>
      </ul>

      <h2 className={h2}>5. Icons and toasts</h2>
      <p className={p}>
        Every name in <Code>iconNames</Code> (34 of them, exported from core) needs a component in <Code>icons.tsx</Code>, drawn in your system&apos;s
        style. Draw your own. Do not copy another icon set&apos;s paths unless its license allows it.
      </p>
      <Block code={iconsCode} label="icons.tsx" />
      <p className={p}>
        Toasts: core owns one queue, <Code>toastQueue</Code>. Your <Code>ToastRegion</Code> renders it with the RAC toast parts. Apps call{' '}
        <Code>toast()</Code>.
      </p>
      <Block code={toastCode} label="groups/feedback.tsx" />

      <h2 className={h2}>6. Register the theme in the catalog</h2>
      <p className={p}>To see it next to the others, add it in four places. Then open any component page with <Code>?theme=paper</Code>.</p>
      <Block code={register} label="checklist" />

      <h2 className={h2}>The fidelity bar</h2>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          <strong>Every value comes from a source.</strong> Use the system&apos;s published tokens (a GitHub token package, a spec page, measured screenshots).
          Cite the source in a comment at the top of each CSS file, and tag numbers that you measured or estimated.
        </li>
        <li className="my-1">
          <strong>Type, spacing, radii, elevation, state layers and motion</strong> follow the system, not a guess. Use its font if the license allows
          bundling, or a close open-source stand-in, and say so.
        </li>
        <li className="my-1">
          <strong>Look at it.</strong> Take screenshots in light and dark and compare them with real screens of the system. Check the Mail, Workspace
          and LayoutRules screens, which must look like a product built with your system.
        </li>
        <li className="my-1">
          <strong>Leave honest notes.</strong> Where you could not match the real system, write a comment starting with <Code>shortcut:</Code> that
          states the limit and when to upgrade it. The Themes page lists such deviations for the existing themes.
        </li>
      </ul>

      <h2 className={h2}>Checks before you call it done</h2>
      <ol className="my-3 list-decimal pl-6">
        <li className="my-1"><Code>npx tsc --noEmit -p apps/catalog</Code> shows no errors in your package.</li>
        <li className="my-1">Every component page returns 200 with <Code>?theme=paper</Code>, and none shows a dashed &quot;missing&quot; placeholder.</li>
        <li className="my-1">Every component in every group is registered in your group files.</li>
        <li className="my-1">Both color schemes, reduced motion and reduced transparency look right.</li>
      </ol>
    </DocPage>
  );
}
