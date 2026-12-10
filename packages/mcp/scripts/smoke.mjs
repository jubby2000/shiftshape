// Smoke test: starts dist/server.js over stdio as an MCP client would, and calls every tool.
//   node scripts/smoke.mjs [outDir]   (writes preview PNGs to outDir, default the OS temp dir)
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] ?? tmpdir();
const client = new Client({ name: 'smoke', version: '0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(pkg, 'dist/server.js')] }));

const tools = await client.listTools();
console.log('tools:', tools.tools.map((t) => t.name).join(', '));
const resources = await client.listResources();
console.log('resources:', resources.resources.length);

const call = async (name, args) => {
  const t0 = Date.now();
  const r = await client.callTool({ name, arguments: args });
  const ms = Date.now() - t0;
  return { r, ms };
};
const firstText = (r) => r.content.find((c) => c.type === 'text')?.text ?? '';
let failed = 0;
const expect = (label, ok, detail) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` (${detail})` : ''}`);
  if (!ok) failed++;
};

{
  const { r } = await call('list_components', {});
  expect('list_components', /## Data display/.test(firstText(r)) && /Stat \(core\)/.test(firstText(r)));
}
{
  const { r } = await call('get_component', { name: 'table' });
  const t = firstText(r);
  expect('get_component Table', /rowHref/.test(t) && /footerRow/.test(t) && /```tsx/.test(t), `${t.length} chars`);
}
{
  const { r } = await call('get_component', { name: 'Buton' });
  expect('get_component typo', /Did you mean: Button/.test(firstText(r)));
}
{
  const { r } = await call('search_docs', { query: 'light-dark browserslist tailwind' });
  expect('search_docs', /browserslist/i.test(firstText(r)));
}
{
  const { r } = await call('get_theme', { id: 'linear' });
  const t = firstText(r);
  expect('get_theme linear', /--ss-code-bg/.test(t) && /@shiftshape\/theme-linear/.test(t));
}
{
  const code = `import { Button, Card, Icon } from '@shiftshape/core';
export default function X() {
  return (
    <Card title="Hi" className="p-4">
      <Button variant="danger" isDisabled="true">Go</Button>
      <Icon name="rocket" />
      <div className="flex gap-2"><button>Raw</button></div>
      <Badge>3</Badge>
    </Card>
  );
}`;
  const { r } = await call('check_usage', { code });
  const t = firstText(r);
  expect('check_usage finds className on Card', /takes no className/.test(t));
  expect('check_usage finds bad variant', /variant="danger" is not a valid value/.test(t));
  expect('check_usage finds string boolean', /isDisabled is a boolean/.test(t));
  expect('check_usage finds bad icon', /No icon named "rocket"/.test(t));
  expect('check_usage finds raw button', /Raw <button>/.test(t));
  expect('check_usage finds missing import', /<Badge> is used but not imported/.test(t));
  const clean = await call('check_usage', { code: '<Column><Heading level={1}>Hi</Heading><Button>Go</Button></Column>' });
  expect('check_usage clean snippet', /No problems found/.test(firstText(clean.r)), firstText(clean.r).slice(0, 80));
}
for (const [theme, scheme] of [['material', 'light'], ['linear', 'dark']]) {
  const { r, ms } = await call('render_preview', {
    theme,
    colorScheme: scheme,
    width: 640,
    code: `<Card title="Two Sum" subtitle="Arrays">
  <Column>
    <Stat label="Tests" value="11/12" delta={{ value: '2', direction: 'up' }} />
    <Row><Button variant="outline">Hint</Button><Button>Run</Button></Row>
  </Column>
</Card>`,
  });
  const img = r.content.find((c) => c.type === 'image');
  if (img) writeFileSync(join(outDir, `mcp-preview-${theme}.png`), Buffer.from(img.data, 'base64'));
  expect(`render_preview ${theme} ${scheme}`, !!img && !r.isError, `${ms} ms; ${firstText(r).split('\n')[0]}`);
}
await client.close();
process.exit(failed ? 1 : 0);
