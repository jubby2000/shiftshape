// Collects everything the MCP server serves into packages/mcp/data/*.json, from the
// same sources the catalog docs use, so the server never needs the repo at run time.
//   props.json, snippets.json, types.json  copied from apps/catalog/generated (scripts/gen-docs.mjs)
//   components.json                        name, group, kind (themed / core / layout), description
//   docs.json                              the catalog's doc pages rendered to text, plus docs/*.md
//   themes.json                            id, name, default accent, --ss-* tokens, notes from the Themes page
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..');
const repo = join(pkg, '..', '..');
const out = join(pkg, 'data');
mkdirSync(out, { recursive: true });

// 1. Regenerate and copy the generated docs data.
execFileSync(process.execPath, [join(repo, 'scripts/gen-docs.mjs')], { stdio: 'inherit' });
const gen = join(repo, 'apps/catalog/generated');
const props = JSON.parse(readFileSync(join(gen, 'props.json'), 'utf8'));
for (const f of ['props.json', 'snippets.json', 'types.json']) writeFileSync(join(out, f), readFileSync(join(gen, f)));

// 2. Components: groups from the contract, core-only pages from the catalog registry.
const contract = readFileSync(join(repo, 'packages/core/src/contract.ts'), 'utf8');
const groupsSrc = contract.slice(contract.indexOf('export const componentGroups'));
const groups = {};
for (const m of groupsSrc.slice(0, groupsSrc.indexOf('};')).matchAll(/^\s*(?:'([^']+)'|(\w+)):\s*\[([^\]]*)\]/gm)) {
  groups[m[1] ?? m[2]] = [...m[3].matchAll(/'(\w+)'/g)].map((x) => x[1]);
}
const registry = readFileSync(join(repo, 'apps/catalog/shell/registry.ts'), 'utf8');
const coreGroup = Object.fromEntries([...registry.slice(registry.indexOf('coreOnlyGroup')).matchAll(/^\s*(\w+): '([^']+)',/gm)].map((m) => [m[1], m[2]]));
const layout = ['Box', 'Row', 'Column', 'Grid', 'Spacer', 'Container', 'HeadingGroup'];
const components = [];
for (const [group, names] of Object.entries(groups)) for (const name of names) components.push({ name, group, kind: 'themed' });
for (const [name, group] of Object.entries(coreGroup)) components.push({ name, group, kind: 'core' });
for (const name of layout) components.push({ name, group: 'Layout', kind: 'layout' });
for (const c of components) c.description = props[c.name]?.description ?? '';
writeFileSync(join(out, 'components.json'), JSON.stringify(components, null, 1));

// 3. Docs: bundle the catalog doc pages and render them to static HTML, then to Markdown-ish text.
const pagesDir = join(repo, 'apps/catalog/docs/pages');
const pages = readdirSync(pagesDir).filter((f) => f.endsWith('.tsx')).map((f) => f.replace('.tsx', ''));
const tmp = join(pkg, '.tmp-docs');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const entry = join(tmp, 'render.tsx');
writeFileSync(
  entry,
  `import { renderToStaticMarkup } from 'react-dom/server';\n` +
    pages.map((p, i) => `import P${i} from ${JSON.stringify(join(pagesDir, p))};`).join('\n') +
    `\nexport const html = {${pages.map((p, i) => `${JSON.stringify(p)}: renderToStaticMarkup(<P${i} />)`).join(',\n')}};\n`,
);
await build({
  entryPoints: [entry],
  outfile: join(tmp, 'render.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  conditions: ['shiftshape-source'],
  loader: { '.css': 'empty', '.woff2': 'empty', '.woff': 'empty' },
  external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
  alias: { 'next/navigation': join(here, 'next-navigation-stub.mjs'), 'next/link': join(here, 'next-link-stub.mjs') },
  logLevel: 'error',
});
const { html } = await import(join(tmp, 'render.mjs'));
rmSync(tmp, { recursive: true, force: true });

const decode = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
function toText(h) {
  let s = h;
  s = s.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/g, (_, c) => `\n\n\`\`\`\n${decode(c.replace(/<[^>]+>/g, ''))}\n\`\`\`\n\n`);
  s = s.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, '\n\n# $1\n\n').replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n\n## $1\n\n').replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '\n\n### $1\n\n');
  s = s.replace(/<li[^>]*>/g, '\n- ').replace(/<\/(p|ul|ol|table|div|section)>/g, '\n\n').replace(/<tr[^>]*>/g, '\n').replace(/<\/t[dh]>/g, ' | ');
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, '`$1`');
  s = s.replace(/<button[\s\S]*?<\/button>/g, '');
  s = decode(s.replace(/<[^>]+>/g, ''));
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
const titles = { GettingStarted: 'Getting started', AiTools: 'AI tools', Theming: 'Theming', LayoutGuide: 'Layout guide', ThemeAuthoring: 'Writing a theme', Themes: 'Themes', Types: 'Shared types' };
const docs = pages.map((p) => ({ id: p, title: titles[p] ?? p, text: toText(html[p]) }));
for (const f of readdirSync(join(repo, 'docs')).filter((f) => f.endsWith('.md'))) {
  docs.push({ id: f.replace('.md', ''), title: f.replace('.md', ''), text: readFileSync(join(repo, 'docs', f), 'utf8') });
}
writeFileSync(join(out, 'docs.json'), JSON.stringify(docs, null, 1));

// 4. Themes: identity from index.ts, tokens from CSS, notes from the rendered Themes page.
const themesText = docs.find((d) => d.id === 'Themes')?.text ?? '';
const themes = [];
for (const dir of readdirSync(join(repo, 'packages')).filter((d) => d.startsWith('theme-'))) {
  const src = readFileSync(join(repo, 'packages', dir, 'src/index.ts'), 'utf8');
  const id = src.match(/id:\s*'([^']+)'/)?.[1];
  const name = src.match(/name:\s*'([^']+)'/)?.[1];
  const accent = src.match(/defaultAccent:\s*'([^']+)'/)?.[1];
  const exportName = src.match(/export const (\w+) = defineTheme/)?.[1];
  const tokens = {};
  const stylesDir = join(repo, 'packages', dir, 'src/styles');
  for (const f of existsSync(stylesDir) ? readdirSync(stylesDir) : []) {
    for (const m of readFileSync(join(stylesDir, f), 'utf8').matchAll(/(--ss-[a-z0-9-]+):\s*([^;]+);/g)) tokens[m[1]] ??= m[2].trim();
  }
  // The Themes page has one "## <Theme name>" section per theme.
  const start = themesText.indexOf(`## ${name}`);
  const next = start >= 0 ? themesText.indexOf('\n## ', start + 3) : -1;
  const notes = start >= 0 ? themesText.slice(start, next > 0 ? next : undefined).trim() : '';
  themes.push({ id, name, package: `@shiftshape/${dir}`, export: exportName, defaultAccent: accent, tokens, notes });
}
writeFileSync(join(out, 'themes.json'), JSON.stringify(themes, null, 1));

// 5. Value exports of @shiftshape/core (for the usage checker and previews) and the icon names.
const coreSrc = join(repo, 'packages/core/src');
const values = new Set();
const index = readFileSync(join(coreSrc, 'index.ts'), 'utf8');
for (const m of index.matchAll(/export \* from '\.\/([\w-]+)'/g)) {
  const file = ['.tsx', '.ts'].map((x) => join(coreSrc, m[1] + x)).find(existsSync);
  for (const e of readFileSync(file, 'utf8').matchAll(/^export (?:const|function|class) (\w+)/gm)) values.add(e[1]);
}
for (const m of index.matchAll(/export \{([^}]*)\} from/g)) {
  for (const part of m[1].split(',')) {
    const n = part.trim();
    if (n && !n.startsWith('type ')) values.add(n.split(/\s+as\s+/).pop());
  }
}
const themeSrc = readFileSync(join(coreSrc, 'theme.tsx'), 'utf8');
const iconNames = [...themeSrc.slice(themeSrc.indexOf('export const iconNames'), themeSrc.indexOf('] as const')).matchAll(/'(\w+)'/g)].map((m) => m[1]);
writeFileSync(join(out, 'exports.json'), JSON.stringify({ values: [...values].sort(), iconNames }, null, 1));

// 6. llms.txt in @shiftshape/core: the rules and the component list for AI tools without MCP.
const groupsOut = new Map();
for (const c of components) groupsOut.set(c.group, [...(groupsOut.get(c.group) ?? []), c.name]);
writeFileSync(
  join(repo, 'packages/core/llms.txt'),
  `# Shiftshape

> A React component library with one API (@shiftshape/core) and swappable themes (@shiftshape/theme-*).
> The same screen code renders as Material 3, Apple, Brutal, Geist, Fluent 2, Carbon, Polaris or Linear.

## Rules for writing Shiftshape UI

- Import every component from @shiftshape/core. Import one theme object and its stylesheet once:
  \`import '@shiftshape/theme-linear/styles.css'\` and \`import { linear } from '@shiftshape/theme-linear'\`.
- Wrap the app in <ThemeProvider theme={...}> inside a 'use client' file (Next.js App Router).
- Components take no className or style. Lay out with Row, Column, Grid, Box, Container and Surface,
  using named steps (gap="md", padding="lg"). Spacing between fields, headings and button rows is
  automatic inside a Column; in server components use <HeadingGroup>, <Column role="form"> and <Row role="actions">.
- Prefer the parts over raw HTML: Heading/Text (not h1/p), Button/Link (not button/a), BulletList,
  DescriptionList, CodeBlock, Table, Disclosure.
- Fields call onChange with the value, not an event. Buttons use onPress. Booleans start with "is".
- Custom UI can read the theme's tokens: --ss-page-bg, --ss-page-fg, --ss-text-muted, --ss-surface-raised,
  --ss-border-color, --ss-code-bg, --ss-font-mono, --ss-tone-<tone>, --ss-space-<step>, --ss-radius-<step>.
  They live on the ThemeProvider element, not :root.
- Links (Button href, Table rowHref, List item href) route on the client inside React Aria's RouterProvider.

## Components

${[...groupsOut].map(([g, names]) => `- ${g}: ${names.join(', ')}`).join('\n')}

## More

- MCP server with props, examples, docs search, a usage checker and rendered previews: @shiftshape/mcp
- Docs in this repository: apps/catalog/docs/pages, docs/LAYOUT-CONTEXT.md, docs/THEME-AUTHORING.md
`,
);

console.log(`mcp data: ${components.length} components, ${docs.length} docs, ${themes.length} themes, ${values.size} exports, ${iconNames.length} icons`);
