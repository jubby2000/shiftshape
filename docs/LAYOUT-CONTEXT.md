# Context-aware layout

Layout components pick sensible defaults from where they sit, so a plain
`<Column>` of a `Heading`, some `Text`, a few fields and a `Row` of buttons
looks finished with no spacing props. Any prop you pass always wins.

## The model

Every layout component reads one React context, `LayoutContext`:

| Field | Meaning |
|---|---|
| `region` | `page` (default), `surface` (inside Surface, Card, Dialog, Sheet, Popover), `toolbar` |
| `depth` | How many surfaces deep (0 on the page) |
| `stack` | How many Columns deep inside the current region |
| `density` | `regular`, or `compact` inside Toolbar and Table |

Surfaces reset `stack` and add one to `depth`. Columns add one to `stack`.
Rows do not change the context.

## Spacing levels

Rules name a level, never a number. Each level is a theme step:

| Level | Step | Use |
|---|---|---|
| section | `xl` | Between page sections |
| block | `md` | Between blocks in a section or card |
| group | `sm` | Between items in a group |
| tight | `2xs` | Inside a heading group |
| form | `--ss-form-gap` (theme, fallback `md`) | Between form fields |

## Rules

| # | Where | Default |
|---|---|---|
| 1 | Column on the page, outermost | gap = section |
| 2 | Column on the page, nested once | gap = block |
| 3 | Column deeper on the page | gap = group |
| 4 | Column in a surface, outermost | gap = block |
| 5 | Column in a surface, nested | gap = group |
| 6 | Column with 2+ field children | gap = form |
| 7 | Heading followed by Text inside a Column | grouped, gap = tight |
| 8 | Row | gap = group, centered |
| 9 | Row of only buttons ("actions") | gap = `xs`, wraps; in a surface and last in its Column: end-aligned; narrower than 300px (a phone-width dialog): buttons fill the row |
| 10 | Row or Column in a toolbar | gap = `2xs` |
| 11 | Surface (raised, sunken, floating) at depth 0 / 1 / 2+ | padding = `lg` / `md` / `sm`. A `base` Surface (the default) is only a background for a pane: no default padding, and it does not start a surface region. |
| 12 | Surface inside a surface | corner = outer corner minus outer padding (concentric), never below `sm` (theme CSS) |
| 13 | Heading inside a surface, no size | one size step smaller than on the page |
| 14 | Button, IconButton, ToggleButton in a compact region, no size | `sm` |

Rules 1-11, 13 and 14 live in `@shiftshape/core`. Rule 12 needs the theme's
own radius, so each theme implements it in CSS with the variables
`--ss-surface-radius` and `--ss-surface-padding` that every Surface sets.

## Escape hatches

- Pass `gap`, `padding`, `size`, `justify` and so on to override any default.
- `useLayout()` returns the current context for custom components.
- `<LayoutRegion>` resets the context (for example inside a
  full-screen overlay that should lay out like a page).

## Server components

Rules 6, 8 and 9 look at the component type of each child. Children that a
React Server Component passes to a client Column or Row arrive as client
references, so their type cannot be read and the rules do not fire. Say it
directly in server pages: `<HeadingGroup>` for a heading with its text,
`<Column role="form">` for fields and `<Row role="actions">` for buttons.
