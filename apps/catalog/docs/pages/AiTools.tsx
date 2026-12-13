'use client';
import type { ReactNode } from 'react';
import { CodeBlock, DocPage } from '../DocsParts';

const h1 = 'mb-2 text-3xl font-semibold tracking-tight';
const h2 = 'mb-3 mt-10 text-xl font-semibold tracking-tight';
const h3 = 'mb-2 mt-6 font-semibold';
const p = 'my-3';
const li = 'my-1';
const code = 'rounded bg-neutral-100 px-1 font-mono text-[12.5px]';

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
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr>{head.map((h) => <th key={h} className="border-b border-neutral-300 py-2 pr-4 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-neutral-200 py-2 pr-4 align-top">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const jsonConfig = `{
  "mcpServers": {
    "shiftshape": {
      "command": "npx",
      "args": ["-y", "@shiftshape/mcp"]
    }
  }
}`;

const claudeCode = `claude mcp add shiftshape -- npx -y @shiftshape/mcp`;

const fromRepo = `npm run build:mcp
# then use: node /absolute/path/to/shiftshape/packages/mcp/dist/server.js`;

const prompt = `Build a settings page for my app with Shiftshape and the Linear theme.
Check the components you need with get_component, run check_usage on the result,
and show me a render_preview in light and dark.`;

export default function AiToolsDoc() {
  return (
    <DocPage>
      <h1 className={h1}>AI tools</h1>
      <p className={p}>
        <Code>@shiftshape/mcp</Code> is an <a className="underline" href="https://modelcontextprotocol.io">MCP</a> server. It gives AI
        coding agents (Kiro, Claude Code, Cursor and others) the props, examples and docs of every component, a checker for Shiftshape
        code, and rendered previews in any theme. It runs on your machine and needs nothing else running.
      </p>

      <h2 className={h2}>Tools</h2>
      <Table
        head={['Tool', 'What it does']}
        rows={[
          [<Code key="1">list_components</Code>, 'Every component by group, and whether it is themed or built in core.'],
          [<Code key="2">get_component</Code>, 'All props (type, default, description) and copy-ready examples. Suggests the right name for a typo.'],
          [<Code key="3">search_docs</Code>, 'Search these guides: setup, Next.js notes, theming, the layout rules, per-theme notes.'],
          [<Code key="4">get_theme</Code>, 'Install and setup lines, options, --ss-* tokens and how the theme differs from the real system.'],
          [<Code key="5">check_usage</Code>, 'Finds unknown props, invalid values, missing required props, className on components, bad icon names, missing imports, and raw HTML that has a Shiftshape part.'],
          [<Code key="6">render_preview</Code>, 'Renders TSX in any theme, light or dark, and returns a PNG. Uses your installed Chrome, Chromium or Edge.'],
        ]}
      />
      <p className={p}>
        The doc pages are also served as MCP resources (<Code>shiftshape://docs/&lt;page&gt;</Code>).
      </p>

      <h2 className={h2}>Set up</h2>
      <h3 className={h3}>Kiro, Cursor, Claude Desktop</h3>
      <p className={p}>
        Add this to the tool&apos;s MCP settings: <Code>~/.kiro/settings/mcp.json</Code> (Kiro), <Code>.cursor/mcp.json</Code>{' '}
        (Cursor) or <Code>claude_desktop_config.json</Code> (Claude Desktop).
      </p>
      <Block code={jsonConfig} label="mcp.json" />
      <h3 className={h3}>Claude Code</h3>
      <Block code={claudeCode} label="shell" />
      <h3 className={h3}>From this repository</h3>
      <p className={p}>To use the server with unreleased changes, build it and point the tool at the file instead of npx:</p>
      <Block code={fromRepo} label="shell" />

      <h2 className={h2}>Using it</h2>
      <p className={p}>Ask for the work as usual and mention the tools when you want them. For example:</p>
      <Block code={prompt} label="prompt" />
      <ul className="my-3 list-disc pl-6">
        <li className={li}>Agents read the server&apos;s instructions on connect: look components up first, lay out with Row, Column, Grid and Surface, then check and preview.</li>
        <li className={li}>
          <Code>render_preview</Code> crops to the content. Pass a <Code>height</Code> for menus and dialogs that need room. If no browser is
          found, set <Code>SHIFTSHAPE_CHROME</Code> to its executable.
        </li>
        <li className={li}><Code>check_usage</Code> only parses the code, so it is fast and works on any file without a project.</li>
      </ul>

      <h2 className={h2}>Without MCP</h2>
      <p className={p}>
        <Code>@shiftshape/core</Code> ships an <Code>llms.txt</Code> with the rules and the component list. Point any AI tool at{' '}
        <Code>node_modules/@shiftshape/core/llms.txt</Code>, or paste it into its rules file (for example <Code>AGENTS.md</Code>).
      </p>
    </DocPage>
  );
}
