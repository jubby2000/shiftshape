// Builds every package under packages/ into dist/ for publishing.
//   node scripts/build-packages.mjs            all packages
//   node scripts/build-packages.mjs core glass only those (folder names)
// JS: one ESM bundle per package (dist/index.js) plus type declarations (dist/index.d.ts).
// Every dependency and peer stays external, so apps share one React, one React Aria
// and one @shiftshape/core. All components are client components, so the bundle starts
// with 'use client' (esbuild drops the per-file directives when it bundles).
// CSS ships as source (src/**/*.css) and is resolved by the app's bundler.
import { build } from 'tsup';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'packages');
const wanted = process.argv.slice(2);
// packages/mcp has its own build (scripts/build.mjs).
const dirs = readdirSync(root).filter((d) => d !== 'mcp' && (!wanted.length || wanted.includes(d)));
// Core first: the themes' type declarations import it.
dirs.sort((a, b) => (a === 'core' ? -1 : b === 'core' ? 1 : a.localeCompare(b)));

for (const dir of dirs) {
  const cwd = join(root, dir);
  const pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
  const external = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
  rmSync(join(cwd, 'dist'), { recursive: true, force: true });
  await build({
    entry: { index: join(cwd, 'src/index.ts') },
    outDir: join(cwd, 'dist'),
    format: ['esm'],
    target: 'es2022',
    platform: 'browser',
    dts: {
      compilerOptions: {
        jsx: 'react-jsx',
        module: 'esnext',
        moduleResolution: 'bundler',
        target: 'es2022',
        lib: ['dom', 'dom.iterable', 'esnext'],
        strict: true,
        skipLibCheck: true,
      },
    },
    sourcemap: true,
    clean: false,
    splitting: false,
    treeshake: true,
    external: [...external, /^react($|\/)/, /^react-dom($|\/)/, /^@shiftshape\//],
    banner: { js: "'use client';" },
    outExtension: () => ({ js: '.js', dts: '.d.ts' }),
    esbuildOptions(o) {
      o.jsx = 'automatic';
      o.logOverride = { 'module-level-directive': 'silent' };
    },
    silent: true,
  });
  // tsup names ESM declarations .d.mts when the build runs outside a "type": "module" cwd.
  const mts = join(cwd, 'dist/index.d.mts');
  if (existsSync(mts)) renameSync(mts, join(cwd, 'dist/index.d.ts'));
  // treeshake runs Rollup, which drops the banner's 'use client'. Without it, a
  // Next.js server component that imports a package crashes (createContext is
  // not a function). Put the directive back as the first line.
  const js = join(cwd, 'dist/index.js');
  const code = readFileSync(js, 'utf8');
  if (!/^\s*['"]use client['"]/.test(code)) writeFileSync(js, `'use client';\n${code}`);
  console.log(`built ${pkg.name}`);
}
