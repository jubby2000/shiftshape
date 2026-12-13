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

const primitives = `import { Box, Column, Container, Grid, Row, Spacer } from '@shiftshape/core';

<Container size="md">                       {/* centered, max width, side padding */}
  <Column gap="lg">
    <Row justify="between">
      <Heading>Projects</Heading>
      <Button iconStart={<Icon name="add" />}>New</Button>
    </Row>

    <Grid minColumnWidth="md" gap="md">      {/* as many 260px-ish columns as fit */}
      <Card title="Alpha" />
      <Card title="Beta" />
      <Card title="Gamma" />
    </Grid>

    <Row>
      <Text tone="muted">3 projects</Text>
      <Spacer />                              {/* pushes the next item to the end */}
      <Button variant="ghost">Archive</Button>
    </Row>
  </Column>
</Container>`;

const beforeAfter = `// Before: every gap is a number someone typed.
<div style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 24 }}>
  <h1 style={{ marginBottom: 4 }}>Invite your team</h1>
  <p style={{ marginTop: 0 }}>They get an email with a link.</p>
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <TextField label="Name" />
    <TextField label="Email" />
  </div>
  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
    <Button variant="ghost">Cancel</Button>
    <Button>Send invite</Button>
  </div>
</div>

// After: no spacing props. The gaps come from the active theme's scale.
<Column>
  <Heading>Invite your team</Heading>
  <Text tone="muted">They get an email with a link.</Text>   {/* grouped with the heading */}
  <TextField label="Name" />                                  {/* 2+ fields: form spacing */}
  <TextField label="Email" />
  <Row>                                                        {/* only buttons: an action row */}
    <Button variant="ghost">Cancel</Button>
    <Button>Send invite</Button>
  </Row>
</Column>`;

const surfaces = `// The same Column code reads differently inside a surface.
<Column>                                   {/* page: section gap (xl) between blocks */}
  <Heading level={1}>Billing</Heading>      {/* page heading: xl */}

  <Surface variant="raised">                {/* depth 1: padding lg */}
    <Column>                                {/* in a surface: block gap (md) */}
      <Heading>Payment method</Heading>     {/* in a surface: one size smaller (lg -> md) */}
      <Text tone="muted">Visa ending 4242</Text>
      <Row>                                 {/* last in its Column, in a surface: end-aligned */}
        <Button variant="outline">Remove</Button>
        <Button>Update</Button>
      </Row>
    </Column>
  </Surface>
</Column>`;

const roles = `// Detection is automatic. Set a role when your own components hide the children.
function EmailField() { return <TextField label="Email" type="email" />; }
function NameField() { return <TextField label="Name" />; }
function SaveButton() { return <Button type="submit">Save</Button>; }

<Column role="form">             {/* wrapped fields: tell the Column it is a form */}
  <NameField />
  <EmailField />
  <Row role="actions">           {/* wrapped buttons: tell the Row it is an action row */}
    <SaveButton />
  </Row>
</Column>

<Column role="none">             {/* turn detection and heading grouping off */}
  <Heading>Plain</Heading>
  <Text>No grouping here.</Text>
</Column>`;

const useLayoutCode = `import { useLayout } from '@shiftshape/core';

function Note({ children }: { children: React.ReactNode }) {
  const { region, depth, density } = useLayout();
  // region: 'page' | 'surface' | 'toolbar'   depth: surfaces deep   density: 'regular' | 'compact'
  return <Text size={density === 'compact' ? 'sm' : 'md'}>{children}</Text>;
}`;

const regionCode = `import { LayoutRegion } from '@shiftshape/core';

// A full-screen overlay you render yourself should lay out like a page again.
<MyFullScreenOverlay>
  <LayoutRegion>
    <Column>
      <Heading level={1}>Onboarding</Heading>
      ...
    </Column>
  </LayoutRegion>
</MyFullScreenOverlay>`;

export default function LayoutGuideDoc() {
  return (
    <DocPage>
      <h1 className={h1}>Layout guide</h1>
      <p className={p}>
        Layout components never take pixels or colors. They take named steps (<Code>sm</Code>, <Code>lg</Code>) and read the value from a
        CSS variable that the active theme defines, so the same screen gets Material&apos;s 16 dp rhythm, Carbon&apos;s 2x grid steps or
        Brutal&apos;s 4 px grid. On top of that, layout components choose sensible defaults from where they sit. A plain{' '}
        <Code>Column</Code> of a heading, some text, a few fields and a row of buttons looks finished with no spacing props. Any prop you
        pass always wins.
      </p>

      <h2 className={h2}>Primitives</h2>
      <Block code={primitives} label="tsx" />
      <Table
        head={['Component', 'What it does', 'Main props']}
        rows={[
          [
            <Code key="1">Box</Code>,
            'A single element with padding, radius, border and sizing. The base of all the others.',
            'as, padding, paddingX, paddingY, paddingTop, paddingBottom, paddingStart, paddingEnd, radius, border, width, height, grow, shrink, overflow',
          ],
          [
            <Code key="2">Row</Code>,
            'Children in a horizontal line, centered on the cross axis.',
            'gap, align, justify, wrap, reverse, role, plus the Box props',
          ],
          [
            <Code key="3">Column</Code>,
            'Children stacked vertically, stretched to the full width.',
            'gap, align, justify, wrap, reverse, role, plus the Box props',
          ],
          [
            <Code key="4">Grid</Code>,
            'CSS grid. Either a fixed number of columns or as many columns as fit.',
            'columns, minColumnWidth, stretch, gap, rowGap, columnGap, align',
          ],
          [
            <Code key="5">Container</Code>,
            'Centered page area with a max width and side padding (paddingX defaults to md).',
            "size: 'sm' | 'md' | 'lg' | 'xl' | 'full' (default 'lg')",
          ],
          [
            <Code key="6">Spacer</Code>,
            'Inside a Row or Column. Without size it grows and pushes siblings apart. With size it is a fixed gap.',
            'size',
          ],
        ]}
      />
      <p className={p}>
        <Code>Box</Code>, <Code>Row</Code>, <Code>Column</Code>, <Code>Grid</Code> and <Code>Container</Code> also accept{' '}
        <Code>as</Code> (the HTML element), <Code>id</Code>, <Code>role</Code>, <Code>aria-label</Code>, <Code>aria-labelledby</Code> and a{' '}
        <Code>className</Code> escape hatch for your own styles. Themes never use it. Their props tables are on the Box, Row, Column, Grid,
        Spacer and Container pages.
      </p>

      <h3 className={h3}>Grid details</h3>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1"><Code>columns={'{3}'}</Code> makes exactly three equal columns.</li>
        <li className="my-1">
          <Code>minColumnWidth</Code> (default <Code>&apos;md&apos;</Code>) makes as many columns as fit, each at least that wide, and never
          wider than the container.
        </li>
        <li className="my-1">
          With <Code>minColumnWidth</Code> and fewer items than columns fit, <Code>stretch</Code> grows the items to fill the row (good for
          dashboard stats). Without it, every tile keeps the same width and the rest stays empty (good for galleries).
        </li>
        <li className="my-1"><Code>gap</Code> defaults to <Code>&apos;md&apos;</Code>. <Code>rowGap</Code> and <Code>columnGap</Code> default to <Code>gap</Code>.</li>
      </ul>

      <h2 className={h2}>Named steps</h2>
      <h3 className={h3}>Space</h3>
      <p className={p}>
        Used by <Code>gap</Code>, <Code>padding*</Code> and <Code>Spacer size</Code>. The pixel values below are the fallbacks core uses when a
        theme does not define a variable. Real themes override them, for example Brutal&apos;s steps run from 4 to 96 px, and Apple&apos;s steps are
        larger on iOS than on macOS.
      </p>
      <Table
        head={['Step', 'CSS variable', 'Fallback']}
        rows={[
          [<Code key="0">none</Code>, '(zero)', '0'],
          [<Code key="1">3xs</Code>, '--ss-space-3xs', '2px'],
          [<Code key="2">2xs</Code>, '--ss-space-2xs', '4px'],
          [<Code key="3">xs</Code>, '--ss-space-xs', '8px'],
          [<Code key="4">sm</Code>, '--ss-space-sm', '12px'],
          [<Code key="5">md</Code>, '--ss-space-md', '16px'],
          [<Code key="6">lg</Code>, '--ss-space-lg', '24px'],
          [<Code key="7">xl</Code>, '--ss-space-xl', '32px'],
          [<Code key="8">2xl</Code>, '--ss-space-2xl', '48px'],
          [<Code key="9">3xl</Code>, '--ss-space-3xl', '64px'],
        ]}
      />
      <h3 className={h3}>Radius, container and column widths</h3>
      <Table
        head={['Type', 'Steps', 'Variables']}
        rows={[
          ['Radius', 'none, sm, md, lg, xl, full', '--ss-radius-sm .. --ss-radius-full (fallbacks 4, 8, 12, 20 px and 9999 px)'],
          ['ContainerSize', 'sm, md, lg, xl, full', '--ss-container-sm .. xl (fallbacks 640, 840, 1080, 1320 px). full removes the max width.'],
          ['ColumnWidth (Grid minColumnWidth)', 'xs, sm, md, lg, xl', '--ss-column-xs .. xl (fallbacks 140, 200, 260, 320, 400 px)'],
        ]}
      />
      <p className={p}>
        <Code>border</Code> on a Box draws a hairline from <Code>--ss-border-width</Code> and <Code>--ss-border-color</Code>, so it follows
        the theme: a 2 px ink line in Brutal, a hairline in most others.
      </p>

      <h2 className={h2}>Context-aware defaults</h2>
      <p className={p}>
        Layout components share one React context, <Code>LayoutContext</Code>. It says where a component sits, so it can pick a default.
      </p>
      <Table
        head={['Field', 'Meaning']}
        rows={[
          [<Code key="1">region</Code>, "'page' (default), 'surface' (inside Surface, Card, Dialog, Sheet or Popover) or 'toolbar'"],
          [<Code key="2">depth</Code>, 'How many surfaces deep. 0 on the page.'],
          [<Code key="3">stack</Code>, 'How many Columns deep inside the current region.'],
          [<Code key="4">density</Code>, "'regular', or 'compact' inside Toolbar and Table."],
          [<Code key="5">parent</Code>, "'row', 'column' or 'none': the nearest layout parent."],
        ]}
      />
      <p className={p}>
        Surfaces reset <Code>stack</Code> and add one to <Code>depth</Code>. Columns add one to <Code>stack</Code>. Rows change nothing.
      </p>

      <h3 className={h3}>Spacing levels</h3>
      <p className={p}>The rules name a level, never a number. Each level maps to a theme step.</p>
      <Table
        head={['Level', 'Step', 'Use']}
        rows={[
          ['section', 'xl', 'Between page sections'],
          ['block', 'md', 'Between blocks in a section or card'],
          ['group', 'sm', 'Between items in a group'],
          ['tight', '2xs', 'Inside a heading group'],
          ['form', '--ss-form-gap (fallback md)', 'Between form fields. Set by the theme.'],
        ]}
      />

      <h3 className={h3}>The rules</h3>
      <Table
        head={['#', 'Where', 'Default']}
        rows={[
          ['1', 'Column on the page, outermost', 'gap = section'],
          ['2', 'Column on the page, nested once', 'gap = block'],
          ['3', 'Column deeper on the page', 'gap = group'],
          ['4', 'Column in a surface, outermost', 'gap = block'],
          ['5', 'Column in a surface, nested', 'gap = group'],
          ['6', 'Column with 2 or more field children', 'gap = form'],
          ['7', 'Heading followed by Text inside a Column', 'grouped, gap = tight'],
          ['8', 'Row', 'gap = group, centered'],
          [
            '9',
            'Row of only buttons (an "action row")',
            'gap = xs and wraps. In a surface and last in its Column: end-aligned. Narrower than 300px (a phone-width dialog): the buttons fill the row, stacked with the primary on top. A 320-360px side column keeps them in a row.',
          ],
          ['10', 'Row or Column in a toolbar', 'gap = 2xs'],
          [
            '11',
            'Surface (raised, sunken, floating) at depth 0 / 1 / 2 and deeper',
            "padding = lg / md / sm. A 'base' Surface (the default) is only a background: no padding, and it does not start a surface region.",
          ],
          ['12', 'Surface inside a surface', 'corner = outer corner minus outer padding (concentric), never below sm. Done in theme CSS.'],
          ['13', 'Heading inside a surface, no size', 'one size step smaller than on the page'],
          ['14', 'Button, IconButton, ToggleButton in a compact region, no size', "size 'sm'"],
        ]}
      />
      <p className={p}>
        Rules 1 to 11, 13 and 14 live in <Code>@shiftshape/core</Code>. Rule 12 needs the theme&apos;s own radii, so each theme does it in
        CSS using two variables that every Surface and Card sets: <Code>--ss-surface-radius</Code> and <Code>--ss-surface-padding</Code>.
      </p>

      <h3 className={h3}>Before and after</h3>
      <Block code={beforeAfter} label="tsx" />
      <Block code={surfaces} label="tsx" />

      <h3 className={h3}>What counts as a field, a button, a heading group</h3>
      <ul className="my-3 list-disc pl-6">
        <li className="my-1">
          <strong>Fields (rule 6):</strong> TextField, SearchField, NumberField, OtpField, TagField, Select, ComboBox, DatePicker,
          DateRangePicker, TimeField, CheckboxGroup, RadioGroup, Slider, Checkbox and Switch. Two or more as direct children make a form.
        </li>
        <li className="my-1">
          <strong>Actions (rule 9):</strong> every child must be a Button, IconButton, ToggleButton, Menu, Dialog, Popover, Tooltip, Link or
          Spacer, and at least one of them a Button, IconButton, ToggleButton, Menu, Dialog or Popover.
        </li>
        <li className="my-1">
          <strong>Heading group (rule 7):</strong> a Heading plus the Text elements right after it, plus a small label or caption Text right
          before it (an eyebrow). The group uses the tight gap. A Column with <Code>gap</Code> of none, 3xs or 2xs skips grouping.
        </li>
        <li className="my-1">
          Detection only sees direct children of the Row or Column (fragments are looked through). A child you wrap in your own component is
          not recognized. That is what <Code>role</Code> is for.
        </li>
      </ul>

      <h2 className={h2}>role=&quot;actions&quot; and role=&quot;form&quot;</h2>
      <p className={p}>
        <Code>Row</Code> accepts <Code>role=&quot;actions&quot;</Code> and <Code>Column</Code> accepts <Code>role=&quot;form&quot;</Code> to opt in when
        detection cannot see your components. Both accept <Code>&quot;none&quot;</Code> to opt out (on a Column that also turns off heading
        grouping). Any other role string is passed to the DOM as the ARIA role.
      </p>
      <Block code={roles} label="tsx" />

      <h2 className={h2}>Base vs. raised surfaces</h2>
      <p className={p}>
        <Code>Surface</Code> is the one layout component that looks different per theme. Its <Code>variant</Code> decides the material:
      </p>
      <Table
        head={['variant', 'What it is', 'Starts a surface region?']}
        rows={[
          [<Code key="1">base</Code>, 'The default. A plain background, same as the page: no card look, no padding. Use it to color a pane.', 'No'],
          [<Code key="2">raised</Code>, "The system's card: above the page.", 'Yes'],
          [<Code key="3">sunken</Code>, 'An inset well.', 'Yes'],
          [<Code key="4">floating</Code>, 'An overlay-style panel: glass on Apple, high elevation on Material.', 'Yes'],
        ]}
      />
      <p className={p}>
        <Code>Card</Code>, <Code>Dialog</Code>, <Code>Sheet</Code> and <Code>Popover</Code> start a surface region too. Pass{' '}
        <Code>padding</Code> or <Code>radius</Code> to a Surface to override the depth-based defaults.
      </p>

      <h2 className={h2}>Escape hatches</h2>
      <h3 className={h3}>useLayout</h3>
      <p className={p}>
        <Code>useLayout()</Code> returns the current context, for custom components that should adapt the same way.
      </p>
      <Block code={useLayoutCode} label="tsx" />
      <h3 className={h3}>LayoutRegion</h3>
      <p className={p}>
        <Code>LayoutRegion</Code> resets the context to the page, for example inside a full-screen overlay that should lay out like a page. It
        currently takes <Code>region=&quot;page&quot;</Code> only.
      </p>
      <Block code={regionCode} label="tsx" />
      <p className={p}>
        To see every rule side by side, open the <a className="underline" href="./LayoutRules">LayoutRules</a> demo in different themes. The{' '}
        <a className="underline" href="./Mail">Mail</a> and <a className="underline" href="./Workspace">Workspace</a> screens are built almost
        entirely from these defaults.
      </p>
    </DocPage>
  );
}
