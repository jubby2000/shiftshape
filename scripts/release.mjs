#!/usr/bin/env node
// Bump every package to the same version (they ship together).
//
//   npm run release patch        0.2.0 -> 0.2.1
//   npm run release minor        0.2.0 -> 0.3.0
//   npm run release major        0.2.0 -> 1.0.0
//   npm run release 0.4.0-beta.1 an exact version
//
// Updates each packages/*/package.json version, every internal @shiftshape/* range to ^<new>,
// the MCP server's reported version, and package-lock.json. Commit it on a branch and open a
// PR: when it merges, .github/workflows/publish.yml publishes the new version to npm.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const arg = process.argv[2];
if (!arg) {
  console.error('usage: npm run release <patch|minor|major|x.y.z>');
  process.exit(1);
}

const dirs = readdirSync(join(root, 'packages')).filter((d) => existsSync(join(root, 'packages', d, 'package.json')));
const read = (d) => JSON.parse(readFileSync(join(root, 'packages', d, 'package.json'), 'utf8'));
const current = read('core').version;

function next(v, kind) {
  const [maj, min, pat] = v.split('-')[0].split('.').map(Number);
  if (kind === 'major') return `${maj + 1}.0.0`;
  if (kind === 'minor') return `${maj}.${min + 1}.0`;
  if (kind === 'patch') return `${maj}.${min}.${pat + 1}`;
  if (/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(kind)) return kind;
  console.error(`not a version or bump kind: ${kind}`);
  process.exit(1);
}
const version = next(current, arg);

for (const d of dirs) {
  const file = join(root, 'packages', d, 'package.json');
  const pkg = read(d);
  if (pkg.private) continue;
  pkg.version = version;
  for (const field of ['dependencies', 'peerDependencies', 'devDependencies']) {
    for (const name of Object.keys(pkg[field] ?? {})) {
      if (name.startsWith('@shiftshape/')) pkg[field][name] = `^${version}`;
    }
  }
  writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');
  console.log(`${pkg.name} ${current} -> ${version}`);
}

// The MCP server reports its version to clients.
const server = join(root, 'packages/mcp/src/server.ts');
const src = readFileSync(server, 'utf8');
const updated = src.replace(/(\{ name: 'shiftshape', version: ')[^']+(' \})/, `$1${version}$2`);
if (updated === src) {
  console.error('could not find the version in packages/mcp/src/server.ts');
  process.exit(1);
}
writeFileSync(server, updated);

execSync('npm install --package-lock-only --ignore-scripts', { cwd: root, stdio: 'inherit' });
console.log(`\nAll packages are at ${version}. Commit on a branch, open a PR, and merge it to publish.`);
