// Bundles src/server.ts to dist/server.js (Node ESM, with a shebang). Dependencies stay external.
import { build } from 'esbuild';
import { chmodSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
await build({
  entryPoints: [join(pkg, 'src/server.ts')],
  outfile: join(pkg, 'dist/server.js'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  external: Object.keys(manifest.dependencies),
  logLevel: 'warning',
});
chmodSync(join(pkg, 'dist/server.js'), 0o755);
console.log('built dist/server.js');
