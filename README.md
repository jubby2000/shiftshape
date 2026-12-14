# Shiftshape

A themeable React component library. You build a screen once with the components from `@shiftshape/core`. A theme package supplies the real implementation of every component, so switching themes changes structure, shape, density, type and motion, not only colors.

Behavior and accessibility come from `react-aria-components`. Themes are plain CSS plus small React wrappers.

## Repo layout

```
packages/
  core/              @shiftshape/core: component contract (props), layout primitives, ThemeProvider, toast, layout context
  theme-material/    Material 3 Expressive
  theme-glass/       Apple (frosted glass and Liquid Glass)
  theme-brutal/      Neo-brutalism
  theme-geist/       Vercel Geist
  theme-fluent/      Microsoft Fluent 2
  theme-carbon/      IBM Carbon
  theme-polaris/     Shopify Polaris
  theme-linear/      Linear
apps/
  catalog/           Next.js catalog: a demo page per component, docs pages, and the Mail and Workspace example screens
docs/                Authoring briefs (THEME-AUTHORING.md, LAYOUT-CONTEXT.md)
scripts/
  gen-docs.mjs       Generates the props tables and code snippets for the catalog
  scaffold-theme.py  Creates an empty theme package
```

## Getting started

Requires a Node.js version supported by Next.js 15 (18.18 or later).

```sh
npm install      # installs every workspace package
npm run dev      # starts the catalog at http://127.0.0.1:4317
```

Open a component page with the theme and options in the URL, for example `http://127.0.0.1:4317/Button?theme=glass&scheme=dark&glass=liquid`. Supported parameters: `theme`, `scheme` (`light`, `dark`, `system`), `glass`, `platform`, `transparency`, `density`, `accent`, `bg` and `toasts`.

Other scripts:

```sh
npm run build        # production build of the catalog
npm run typecheck    # tsc --noEmit -p apps/catalog (checks core, every theme and the catalog)
```

Use it in your own app: see [Getting started](apps/catalog/docs/pages/GettingStarted.tsx), or the README of each package.

## Packages

`@shiftshape/core` plus one package per theme (`@shiftshape/theme-material`, `-glass`, `-brutal`, `-geist`, `-fluent`, `-carbon`, `-polaris`, `-linear`). An app installs core and the themes it uses.

```sh
npm run build:packages   # dist/ for every package (ESM + .d.ts, 'use client')
npm run pack:packages    # .tgz files in ./packed, to try in another app with npm install ./packed/<file>.tgz
```

Each package's `exports` also has a `shiftshape-source` condition that points at `src/`. The catalog resolves it (see `apps/catalog/next.config.mjs` and its tsconfig), so it runs from source and never needs a build. Published apps get `dist/`.

### Releasing

All packages share one version. To release:

1. On a branch, run `npm run release patch` (or `minor`, `major`, or an exact `x.y.z`). It bumps every package, the internal `@shiftshape/*` ranges, the MCP server's version and the lockfile.
2. Commit, open a PR and merge it.
3. [`publish.yml`](.github/workflows/publish.yml) builds, smoke-tests the MCP server and publishes every version that npm doesn't have yet, with provenance. It then tags `vX.Y.Z` and creates a GitHub release with generated notes.

The workflow signs in with npm trusted publishing, so no token is stored. Each package needs it set up once on npmjs.com: package → Settings → Trusted Publisher → GitHub Actions, owner `jubby2000`, repository `shiftshape`, workflow `publish.yml`. `npm run publish:new -- --dry-run` lists what would be published. The manual fallback is `npm run publish:packages` after `npm login` (only `packages/*`; the catalog app is private). Every package runs its build in `prepack`.

## AI tools

`@shiftshape/mcp` gives AI coding agents every component's props and examples, a usage checker and rendered previews. Add it to Kiro, Cursor or Claude Desktop:

```json
{ "mcpServers": { "shiftshape": { "command": "npx", "args": ["-y", "@shiftshape/mcp"] } } }
```

Claude Code: `claude mcp add shiftshape -- npx -y @shiftshape/mcp`. Details: [packages/mcp](packages/mcp/README.md).

## Docs

Live site: [jubby2000.github.io/shiftshape](https://jubby2000.github.io/shiftshape/)


The documentation lives in the catalog under the Docs group in the sidebar:

- [Getting started](apps/catalog/docs/pages/GettingStarted.tsx)
- [Theming](apps/catalog/docs/pages/Theming.tsx)
- [Layout guide](apps/catalog/docs/pages/LayoutGuide.tsx)
- [AI tools](apps/catalog/docs/pages/AiTools.tsx): the MCP server for AI coding agents
- [Theme authoring](apps/catalog/docs/pages/ThemeAuthoring.tsx)
- [Themes](apps/catalog/docs/pages/Themes.tsx)

### How the docs are generated

`scripts/gen-docs.mjs` reads the TypeScript source and writes three files to `apps/catalog/generated/`:

- `props.json`: the props of every component, taken from the interfaces in `packages/core/src/contract.ts` and `packages/core/src/layout.tsx`. The description is the JSDoc comment on each prop. A sentence like `Default 'md'.` at the end of a comment fills the Default column.
- `types.json`: the shared types (Size, Tone, Space, Item, ...) for the Types page.
- `snippets.json`: the code inside each `<Section title="...">` of the demos in `apps/catalog/demos/`, shown under "Show code".

The script runs automatically before `npm run dev` and `npm run build` (the `predev` and `prebuild` scripts of `apps/catalog`). Run it yourself with `node scripts/gen-docs.mjs` after you edit a prop comment. Documenting a prop means writing its JSDoc. Do not edit the generated files.

## Adding a theme

1. Scaffold the package from the repo root:
   ```sh
   python3 scripts/scaffold-theme.py <id> "<Name>" "<#accent>" <font-package>...
   npm install
   ```
2. Implement every component in `packages/theme-<id>/src/groups/*.tsx` with react-aria-components, and style it in `src/styles/*.css`, scoped under `[data-ss-theme='<id>']`. Define the required tokens (`--ss-page-*`, `--ss-space-*`, `--ss-radius-*`, and so on) in the theme CSS.
3. Register it in the catalog: add the package to `apps/catalog/package.json`, to the `themes` array in `apps/catalog/next.config.mjs`, import its `styles.css` in `apps/catalog/app/layout.tsx`, and add it to the `themes` array in `apps/catalog/shell/Shell.tsx`.
4. Run `npm run typecheck` and open every component page with `?theme=<id>`.

The full guide, with code and the fidelity bar, is [Theme authoring](apps/catalog/docs/pages/ThemeAuthoring.tsx). The original brief is [docs/THEME-AUTHORING.md](docs/THEME-AUTHORING.md), and the layout rules are in [docs/LAYOUT-CONTEXT.md](docs/LAYOUT-CONTEXT.md).

## License

MIT, see [LICENSE](LICENSE). Bundled fonts keep their own licenses (SIL Open Font License); see the Themes docs page.

The themes recreate the look of public design systems. Shiftshape is not affiliated with, endorsed by or sponsored by Google, Apple, Vercel, Microsoft, IBM, Shopify or Linear. Their names are trademarks of their owners.
