'use client';
import type { ReactNode } from 'react';
import { CodeBlock, DocPage } from '../DocsParts';

const h1 = 'mb-2 text-3xl font-semibold tracking-tight';
const h2 = 'mb-3 mt-10 text-xl font-semibold tracking-tight';
const p = 'my-3';
const code = 'rounded bg-neutral-100 px-1 font-mono text-[12.5px]';
const li = 'my-1';

function Code({ children }: { children: ReactNode }) {
  return <code className={code}>{children}</code>;
}
function Block({ code: c, label }: { code: string; label?: string }) {
  return (
    <div className="my-4">
      <CodeBlock code={c} label={label} />
    </div>
  );
}

const install = `# Core plus the one theme you use. Other themes are separate packages.
npm install @shiftshape/core @shiftshape/theme-material`;

const importStyles = `// Once, at the top of your app. Each theme ships one stylesheet:
import '@shiftshape/theme-material/styles.css';`;

const providers = `'use client';
import type { ReactNode } from 'react';
import { ThemeProvider, ToastRegion } from '@shiftshape/core';
import { material } from '@shiftshape/theme-material';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      theme={material}
      colorScheme="system"
      style={{ minHeight: '100vh' }}
    >
      {children}
      <ToastRegion />
    </ThemeProvider>
  );
}`;

const firstScreen = `'use client';
import { useState } from 'react';
import { Button, Column, Container, Heading, Row, Text, TextField, toast } from '@shiftshape/core';

export function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Container size="sm" paddingY="xl">
      <Column>
        <Heading level={1}>Welcome back</Heading>
        <Text tone="muted">Sign in to see your projects.</Text>

        <TextField label="Email" type="email" value={email} onChange={setEmail} />
        <TextField label="Password" type="password" value={password} onChange={setPassword} />

        <Row>
          <Button variant="ghost">Forgot password</Button>
          <Button onPress={() => toast({ title: 'Signed in', tone: 'positive' })}>Sign in</Button>
        </Row>
      </Column>
    </Container>
  );
}`;

const switcher = `'use client';
import { useState, type ReactNode } from 'react';
import { SegmentedControl, ThemeProvider } from '@shiftshape/core';
import { material } from '@shiftshape/theme-material';
import { glass } from '@shiftshape/theme-glass';
import { brutal } from '@shiftshape/theme-brutal';
import '@shiftshape/theme-material/styles.css';
import '@shiftshape/theme-glass/styles.css';
import '@shiftshape/theme-brutal/styles.css';

const themes = { material, glass, brutal };
type ThemeId = keyof typeof themes;

export function ThemedApp({ children }: { children: ReactNode }) {
  const [id, setId] = useState<ThemeId>('material');
  return (
    <ThemeProvider theme={themes[id]} style={{ minHeight: '100vh' }}>
      <SegmentedControl
        aria-label="Theme"
        items={Object.keys(themes).map((key) => ({ id: key, label: key }))}
        selectedKey={id}
        onSelectionChange={(key) => setId(key as ThemeId)}
      />
      {children}
    </ThemeProvider>
  );
}`;

const routerSnippet = `'use client';
// providers.tsx: links (Button href, Table rowHref, Link) navigate with Next's router.
import { useRouter } from 'next/navigation';
import { RouterProvider } from 'react-aria-components';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <RouterProvider navigate={router.push}>
      <ThemeProvider theme={material}>{children}</ThemeProvider>
    </RouterProvider>
  );
}`;

const serverPage = `// app/applications/page.tsx  (a server component)
import { Column, Heading, HeadingGroup, Row, Text, Button } from '@shiftshape/core';

export default function Page() {
  return (
    <Column>
      <HeadingGroup>
        <Heading level={1}>Applications</Heading>
        <Text tone="muted">64 sent, 7 interviews</Text>
      </HeadingGroup>
      <Row role="actions">
        <Button href="/applications/new">New application</Button>
      </Row>
    </Column>
  );
}`;

const browserslist = `// package.json
"browserslist": ["chrome >= 123", "edge >= 123", "firefox >= 120", "safari >= 17.5"]`;

const richText = `'use client';
// A themed rich-text field: Tiptap does the editing, Shiftshape tokens do the look.
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { IconButton, Icon, Text, Toolbar } from '@shiftshape/core';

export function RichTextField({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false, // Next.js: render on the client only
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  return (
    <div style={{ display: 'grid', gap: 'var(--ss-space-xs)' }}>
      <Text variant="label">{label}</Text>
      <Toolbar aria-label="Formatting">
        <IconButton aria-label="Bold" icon={<Icon name="bold" />} isSelected={editor?.isActive('bold')} onChange={() => editor?.chain().focus().toggleBold().run()} />
        <IconButton aria-label="Italic" icon={<Icon name="italic" />} isSelected={editor?.isActive('italic')} onChange={() => editor?.chain().focus().toggleItalic().run()} />
      </Toolbar>
      <EditorContent
        editor={editor}
        style={{
          minHeight: 160,
          padding: 'var(--ss-space-sm)',
          border: 'var(--ss-border-width) solid var(--ss-border-color)',
          borderRadius: 'var(--ss-radius-md)',
        }}
      />
    </div>
  );
}`;

const nextLayout = `// app/layout.tsx  (a server component: no ThemeProvider here)
import '@shiftshape/theme-material/styles.css';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}`;

export default function GettingStartedDoc() {
  return (
    <DocPage>
      <h1 className={h1}>Getting started</h1>
      <p className={p}>
        Shiftshape is a React component library with one API and many themes. You write the screen once with components from{' '}
        <Code>@shiftshape/core</Code>. A theme package supplies the implementation of every component. Switching the theme changes
        the structure, shape, density, type and motion of the whole app, not only its colors. There are eight themes: Material 3
        Expressive, Apple (glass), Neo-brutalism, Vercel Geist, Microsoft Fluent 2, IBM Carbon, Shopify Polaris and Linear. They
        differ in how a switch is built and how a dialog opens, and none of that shows up in your code.
      </p>
      <p className={p}>
        Behavior and accessibility come from <Code>react-aria-components</Code>. Themes only decide how things look and move.
        Components take no <Code>className</Code> or <Code>style</Code>: you arrange them with layout primitives (<Code>Row</Code>,{' '}
        <Code>Column</Code>, <Code>Grid</Code>, <Code>Surface</Code>) and the active theme owns the inside.
      </p>

      <h2 className={h2}>1. Install</h2>
      <p className={p}>
        Install the core package and one theme. Each theme is its own package with its own fonts, so an app only downloads
        the theme it uses. The packages ship compiled ES modules with type declarations, plus their CSS as plain files.
      </p>
      <Block code={install} label="shell" />
      <p className={p}>
        You need React 19 (peer dependency) and a bundler that handles CSS imports. Install the core package plus at least one
        theme.
      </p>

      <h2 className={h2}>2. Import a theme&apos;s styles</h2>
      <p className={p}>
        Components render plain DOM, and the theme&apos;s stylesheet gives it a look. Every theme exports{' '}
        <Code>styles.css</Code>. It also pulls in the theme&apos;s font through <Code>@fontsource</Code> and the shared layout rules
        from core. All theme CSS is scoped under <Code>[data-ss-theme=&apos;&lt;id&gt;&apos;]</Code>, so you can import several
        themes in one app without them clashing.
      </p>
      <Block code={importStyles} label="tsx" />

      <h2 className={h2}>3. Wrap the app in ThemeProvider</h2>
      <p className={p}>
        <Code>ThemeProvider</Code> renders a <Code>div</Code> that carries the theme&apos;s data attributes and CSS variables. It also
        creates the portal host that popovers, menus and dialogs render into, so overlays stay inside the themed subtree. Every
        Shiftshape component must be inside one.
      </p>
      <p className={p}>
        The provider paints the theme's page background and text color (<Code>--ss-page-bg</Code>,{' '}
        <Code>--ss-page-fg</Code>); pass <Code>paint={'{false}'}</Code> if it wraps only part of a page with its own
        background. Render <Code>ToastRegion</Code> once inside it if you use <Code>toast()</Code>.
      </p>
      <Block code={providers} label="providers.tsx" />

      <h2 className={h2}>4. Build a first screen</h2>
      <p className={p}>
        This screen has no spacing props. A <Code>Column</Code> picks its gap from where it sits, two or more fields get form
        spacing, and a <Code>Heading</Code> followed by <Code>Text</Code> is grouped tightly. The <Code>Row</Code> holds only buttons, so
        it is treated as an action row. See the layout guide for the rules.
      </p>
      <Block code={firstScreen} label="sign-in.tsx" />
      <p className={p}>
        Components use <Code>onPress</Code> for buttons and <Code>onChange</Code> for fields (called with the new value, not an
        event). Booleans are prefixed <Code>is</Code>, as in <Code>isDisabled</Code>. Every prop is listed on each component page in
        the sidebar.
      </p>

      <h2 className={h2}>5. Switch themes at runtime</h2>
      <p className={p}>
        The theme is an ordinary prop. Keep it in state and pass a different one. No component code changes, and the new theme&apos;s
        styles are already loaded because you imported them.
      </p>
      <Block code={switcher} label="themed-app.tsx" />
      <p className={p}>
        The other <Code>ThemeProvider</Code> options (color scheme, accent, glass mode and more) can be changed the same way. They are
        covered on the Theming page.
      </p>

      <h2 className={h2}>Next.js (App Router)</h2>
      <ul className="my-3 list-disc pl-6">
        <li className={li}>
          <strong>Mark the provider as a client component.</strong> <Code>ThemeProvider</Code> takes a theme object that contains
          React components, and those cannot be passed from a server component to a client component. Create a{' '}
          <Code>&apos;use client&apos;</Code> file like <Code>providers.tsx</Code> above, import the theme there, and render it from{' '}
          <Code>app/layout.tsx</Code>.
        </li>
        <li className={li}>
          <strong>Import styles.css in the root layout</strong> (a server component can import CSS) or in the client file.
        </li>
        <li className={li}>
          Any file that uses a Shiftshape component with state or event handlers needs <Code>&apos;use client&apos;</Code>. The
          packages themselves are marked <Code>&apos;use client&apos;</Code>.
        </li>
        <li className={li}>
          Tailwind and other global CSS can run next to it. Theme CSS is scoped under <Code>[data-ss-theme]</Code> and never
          touches the rest of the page.
        </li>
        <li className={li}>
          <strong>Use HeadingGroup and the role props in server pages.</strong> Column spots a Heading with its Text, a group of
          fields or a row of buttons by looking at its children&apos;s component types. Children that come from a server component
          reach it as references, so it cannot see what they are. Say it directly: <Code>&lt;HeadingGroup&gt;</Code>,{' '}
          <Code>&lt;Column role=&quot;form&quot;&gt;</Code> and <Code>&lt;Row role=&quot;actions&quot;&gt;</Code>.
        </li>
        <li className={li}>
          <strong>Route links with RouterProvider.</strong> <Code>Button href</Code>, <Code>Table rowHref</Code> and{' '}
          <Code>Link</Code> render real links. Wrap the app in React Aria&apos;s <Code>RouterProvider</Code> so they use Next&apos;s
          client-side router instead of a full page load.
        </li>
      </ul>
      <Block code={serverPage} label="app/applications/page.tsx" />
      <Block code={routerSnippet} label="providers.tsx" />
      <Block code={nextLayout} label="app/layout.tsx" />
      <p className={p}>
        With <Code>colorScheme=&quot;system&quot;</Code> (the default) the server cannot know the visitor&apos;s scheme. Themes use CSS{' '}
        <Code>light-dark()</Code>, so the browser picks the right colors without a flash, but the Material and Fluent themes compute
        their palette in a client <Code>Root</Code>, so keep their provider in a client component as shown.
      </p>

      <h3 className="mb-2 mt-6 font-semibold">light-dark() and browserslist</h3>
      <p className={p}>
        Every theme writes its colors with CSS <Code>light-dark()</Code> and switches them with the <Code>color-scheme</Code> that
        ThemeProvider sets. Tailwind v4 and other Lightning CSS pipelines rewrite <Code>light-dark()</Code> into a fallback when
        your browserslist includes browsers without it (before Chrome 123, Firefox 120 and Safari 17.5). The fallback only follows
        the operating system, so <Code>colorScheme=&quot;dark&quot;</Code> and a light/dark switch stop working. Either import the
        theme stylesheet from JavaScript (as above, so it skips the CSS pipeline), or set browserslist to versions that support{' '}
        <Code>light-dark()</Code>:
      </p>
      <Block code={browserslist} label="package.json" />

      <h2 className={h2}>Rich text</h2>
      <p className={p}>
        Shiftshape has no rich-text editor on purpose; editors are hard to get right and good ones exist. Wrap one, such as
        Tiptap, and dress it with the theme&apos;s tokens and controls. The theme&apos;s Toolbar and IconButtons give it the
        native look, and <Code>--ss-border-color</Code>, <Code>--ss-radius-md</Code> and the spacing steps match the frame to
        the other fields.
      </p>
      <Block code={richText} label="rich-text-field.tsx" />

      <h2 className={h2}>Where to go next</h2>
      <ul className="my-3 list-disc pl-6">
        <li className={li}>
          <a className="underline" href="./Theming">Theming</a>: every ThemeProvider option, the list of themes, icons and toasts.
        </li>
        <li className={li}>
          <a className="underline" href="./LayoutGuide">Layout guide</a>: Row, Column, Grid, Surface, spacing steps and the
          context-aware rules.
        </li>
        <li className={li}>
          <a className="underline" href="./Themes">Themes</a>: what each theme is based on and where it differs from the real
          system.
        </li>
        <li className={li}>
          <a className="underline" href="./AiTools">AI tools</a>: the MCP server that gives AI coding agents props, examples, a checker and previews.
        </li>
        <li className={li}>
          <a className="underline" href="./ThemeAuthoring">Theme authoring</a>: write your own theme package.
        </li>
        <li className={li}>
          <a className="underline" href="./Mail">Mail</a> and <a className="underline" href="./Workspace">Workspace</a>: full
          screens built only from core components. Open them with each theme to see the same code change character.
        </li>
        <li className={li}>
          <a className="underline" href="./Types">Types</a>: the shared types used in props tables.
        </li>
      </ul>
    </DocPage>
  );
}
