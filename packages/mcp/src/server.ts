#!/usr/bin/env node
// Shiftshape MCP server (stdio). Tools for AI coding agents working with Shiftshape:
//   list_components, get_component, search_docs, get_theme, check_usage, render_preview
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { checkUsage } from './check';
import { components, docs, props, snippets, themes, types } from './data';
import { closeBrowser, renderPreview } from './preview';

const server = new McpServer(
  { name: 'shiftshape', version: '0.2.2' },
  {
    instructions: [
      'Shiftshape is a React component library: one API (@shiftshape/core) and swappable themes (@shiftshape/theme-*).',
      'Before writing UI: list_components to see what exists, get_component for exact props and examples.',
      'Lay screens out with Row, Column, Grid, Box and Surface (named spacing steps); components take no className or style.',
      'After writing UI: check_usage to catch wrong props and raw HTML, then render_preview to see it in a theme.',
    ].join(' '),
  },
);

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

/** Edit distance, for "did you mean" suggestions. */
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/* ------------------------------------------------------------ list_components */
server.registerTool(
  'list_components',
  {
    title: 'List Shiftshape components',
    description:
      'All Shiftshape components by group (Actions, Text input, Layout, Data display, ...). "themed" components look different per theme; "core" and "layout" ones are built once from themed parts and tokens.',
    inputSchema: { group: z.string().optional().describe('Only this group, for example "Data display".') },
    annotations: { readOnlyHint: true },
  },
  async ({ group }) => {
    const list = components.filter((c) => !group || c.group.toLowerCase() === group.toLowerCase());
    const byGroup = new Map<string, string[]>();
    for (const c of list) {
      const line = `- ${c.name}${c.kind !== 'themed' ? ` (${c.kind})` : ''}${c.description ? `: ${c.description.split('\n')[0]}` : ''}`;
      byGroup.set(c.group, [...(byGroup.get(c.group) ?? []), line]);
    }
    if (!byGroup.size) return text(`No group "${group}". Groups: ${[...new Set(components.map((c) => c.group))].join(', ')}.`);
    return text(
      [...byGroup].map(([g, lines]) => `## ${g}\n${lines.join('\n')}`).join('\n\n') +
        '\n\nAll are imported from @shiftshape/core. Use get_component for props and examples.',
    );
  },
);

/* -------------------------------------------------------------- get_component */
server.registerTool(
  'get_component',
  {
    title: 'Get a component: props and examples',
    description: 'Every prop of one component (type, default, description) and copy-ready examples from the catalog.',
    inputSchema: {
      name: z.string().describe('Component name, for example "Table" or "Button".'),
      examples: z.number().int().min(0).max(20).optional().describe('How many examples to include. Default 4.'),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ name, examples = 4 }) => {
    const key = Object.keys(props).find((k) => k.toLowerCase() === name.toLowerCase()) ?? components.find((c) => c.name.toLowerCase() === name.toLowerCase())?.name;
    if (!key) {
      const near = components.map((c) => c.name).filter((n) => distance(n.toLowerCase(), name.toLowerCase()) <= 2 || n.toLowerCase().startsWith(name.toLowerCase().slice(0, 3)));
      return text(`No component "${name}".${near.length ? ` Did you mean: ${near.join(', ')}?` : ''} Use list_components.`);
    }
    const meta = components.find((c) => c.name === key);
    const p = props[key];
    const out: string[] = [`# ${key}`, '', `import { ${key} } from '@shiftshape/core';`];
    if (meta) out.push('', `Group: ${meta.group}. ${meta.kind === 'themed' ? 'Each theme draws it in its own style.' : 'Built in core from themed parts, so it matches every theme.'}`);
    if (p?.description) out.push('', p.description);
    if (p) {
      out.push('', `## Props (${p.interface})`);
      for (const pr of p.props) {
        out.push(`- \`${pr.name}${pr.required ? '' : '?'}: ${pr.type}\`${pr.default ? ` (default ${pr.default})` : ''}${pr.description ? ` - ${pr.description.replace(/\n/g, ' ')}` : ''}`);
      }
      const used = Object.keys(types).filter((t) => p.props.some((pr) => new RegExp(`\\b${t}\\b`).test(pr.type)));
      if (used.length) {
        out.push('', '## Types used');
        for (const t of used) out.push(`- ${t}: ${types[t].type ?? types[t].kind}${types[t].description ? ` - ${types[t].description}` : ''}`);
      }
    } else out.push('', '(No props table; it takes children only.)');
    const ex = Object.entries(snippets[key] ?? {}).slice(0, examples);
    if (ex.length) {
      out.push('', '## Examples', '(Catalog demos: className on plain divs there is catalog layout, not part of the component API.)');
      for (const [title, code] of ex) out.push('', `### ${title}`, '```tsx', code, '```');
    }
    return text(out.join('\n'));
  },
);

/* ---------------------------------------------------------------- search_docs */
const sections = docs.flatMap((d) => {
  const parts = d.text.split(/\n(?=#{1,3} )/);
  return parts.map((t) => ({ doc: d.title, heading: (t.match(/^#{1,3} (.*)/)?.[1] ?? d.title).trim(), text: t.trim() }));
});
server.registerTool(
  'search_docs',
  {
    title: 'Search the Shiftshape docs',
    description: 'Search the guides: getting started, Next.js setup, theming options, the layout rules, writing a theme, per-theme notes.',
    inputSchema: {
      query: z.string().describe('Words to look for, for example "server components heading group" or "light-dark browserslist".'),
      limit: z.number().int().min(1).max(10).optional().describe('Sections to return. Default 4.'),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ query, limit = 4 }) => {
    const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 1);
    const scored = sections
      .map((s) => {
        const hay = s.text.toLowerCase();
        const head = s.heading.toLowerCase();
        let score = 0;
        for (const t of terms) {
          const n = hay.split(t).length - 1;
          score += Math.min(n, 8) + (head.includes(t) ? 6 : 0);
        }
        return { s, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    if (!scored.length) return text(`Nothing found for "${query}". Docs: ${docs.map((d) => d.title).join(', ')}.`);
    return text(scored.map(({ s }) => `--- ${s.doc} > ${s.heading}\n${s.text.slice(0, 3500)}`).join('\n\n'));
  },
);

/* ------------------------------------------------------------------ get_theme */
server.registerTool(
  'get_theme',
  {
    title: 'Get theme setup and tokens',
    description: 'How to install and use a theme, its options, its --ss-* tokens (for custom UI), and how it differs from the real design system. Without an id, lists the themes.',
    inputSchema: { id: z.string().optional().describe('Theme id: material, glass, brutal, geist, fluent, carbon, polaris or linear.') },
    annotations: { readOnlyHint: true },
  },
  async ({ id }) => {
    if (!id) {
      return text(
        themes.map((t) => `- ${t.id}: ${t.name} (${t.package}, default accent ${t.defaultAccent})`).join('\n') +
          '\n\nUse get_theme with an id for setup and tokens.',
      );
    }
    const t = themes.find((x) => x.id === id || x.name.toLowerCase() === id.toLowerCase());
    if (!t) return text(`No theme "${id}". Themes: ${themes.map((x) => x.id).join(', ')}.`);
    const tokens = Object.entries(t.tokens).map(([k, v]) => `- ${k}: ${v}`).join('\n');
    return text(
      [
        `# ${t.name} (${t.id})`,
        '',
        '```sh',
        `npm install @shiftshape/core ${t.package}`,
        '```',
        '```tsx',
        `import '${t.package}/styles.css';`,
        `import { ThemeProvider } from '@shiftshape/core';`,
        `import { ${t.export} } from '${t.package}';`,
        '',
        `<ThemeProvider theme={${t.export}} colorScheme="system">{children}</ThemeProvider>`,
        '```',
        '',
        t.notes,
        '',
        '## Tokens (read them in custom CSS; they live on the ThemeProvider element, not :root)',
        tokens,
      ].join('\n'),
    );
  },
);

/* ---------------------------------------------------------------- check_usage */
server.registerTool(
  'check_usage',
  {
    title: 'Check Shiftshape usage',
    description:
      'Reads TSX and reports: unknown components and props, invalid values for union props, missing required props, className/style on components, unknown icon names, and raw HTML elements that have a Shiftshape part.',
    inputSchema: { code: z.string().describe('A TSX file or a JSX snippet.') },
    annotations: { readOnlyHint: true },
  },
  async ({ code }) => {
    const { issues, summary } = checkUsage(code);
    if (!issues.length) return text(summary);
    return text(
      `${summary}\n\n` +
        issues.map((i) => `${i.severity.toUpperCase()} ${i.line}:${i.column} ${i.message}${i.fix ? `\n  fix: ${i.fix}` : ''}`).join('\n'),
    );
  },
);

/* ------------------------------------------------------------- render_preview */
server.registerTool(
  'render_preview',
  {
    title: 'Render a preview',
    description:
      'Renders TSX in a theme with headless Chrome and returns a PNG. Pass JSX (all @shiftshape/core exports and React hooks are in scope), or a module with export default. Needs Chrome, Chromium or Edge installed (or SHIFTSHAPE_CHROME).',
    inputSchema: {
      code: z.string().describe('JSX, or TSX that defines a component.'),
      theme: z.string().describe('Theme id: material, glass, brutal, geist, fluent, carbon, polaris or linear.'),
      colorScheme: z.enum(['light', 'dark']).optional(),
      width: z.number().int().min(240).max(2400).optional().describe('Viewport width in CSS px. Default 900.'),
      height: z.number().int().min(160).max(4000).optional().describe('Viewport height. Without it the image is cropped to the content. Set it for overlays (menus, dialogs) that need room.'),
      fullPage: z.boolean().optional().describe('With height: capture the whole scrollable page instead of the viewport.'),
      padding: z.number().int().min(0).max(200).optional().describe('Padding around the snippet in px. Default 24.'),
      accent: z.string().optional().describe('Any CSS color.'),
      density: z.enum(['auto', 'compact', 'touch']).optional().describe('Material only.'),
      glass: z.enum(['frosted', 'liquid']).optional().describe('Apple only.'),
      platform: z.enum(['auto', 'ios', 'macos']).optional().describe('Apple only.'),
      transparency: z.enum(['system', 'full', 'reduced']).optional(),
    },
    annotations: { readOnlyHint: true },
  },
  async (args) => {
    try {
      const { png, path, warnings } = await renderPreview(args);
      return {
        content: [
          { type: 'image' as const, data: png.toString('base64'), mimeType: 'image/png' },
          { type: 'text' as const, text: `Saved to ${path}${warnings.length ? `\nWarnings:\n${warnings.slice(0, 10).join('\n')}` : ''}` },
        ],
      };
    } catch (e) {
      return { ...text(`Preview failed: ${(e as Error).message}`), isError: true };
    }
  },
);

/* ------------------------------------------------------------------ resources */
for (const d of docs) {
  server.registerResource(d.id, `shiftshape://docs/${d.id}`, { title: d.title, mimeType: 'text/markdown' }, async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: d.text }],
  }));
}

const transport = new StdioServerTransport();
await server.connect(transport);
const stop = async () => {
  await closeBrowser();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
process.stdin.on('close', stop);
