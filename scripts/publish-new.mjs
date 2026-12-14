#!/usr/bin/env node
// Publish every public package whose version is not on npm yet. Run by
// .github/workflows/publish.yml after the packages are built. Safe to rerun: versions that are
// already published are skipped, so a half-finished release finishes on the next run.
//
//   node scripts/publish-new.mjs            publish (with provenance in CI)
//   node scripts/publish-new.mjs --dry-run  list what would be published
import { readFileSync, readdirSync, existsSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dry = process.argv.includes('--dry-run');
const inCI = !!process.env.GITHUB_ACTIONS;

function onNpm(name, version) {
  try {
    execFileSync('npm', ['view', `${name}@${version}`, 'version'], { stdio: ['ignore', 'pipe', 'ignore'] });
    return true;
  } catch {
    return false; // npm view exits non-zero for a version that does not exist
  }
}

const published = [];
for (const d of readdirSync(join(root, 'packages'))) {
  const file = join(root, 'packages', d, 'package.json');
  if (!existsSync(file)) continue;
  const pkg = JSON.parse(readFileSync(file, 'utf8'));
  if (pkg.private) continue;
  if (onNpm(pkg.name, pkg.version)) {
    console.log(`skip  ${pkg.name}@${pkg.version} (already on npm)`);
    continue;
  }
  console.log(`${dry ? 'would publish' : 'publish'}  ${pkg.name}@${pkg.version}`);
  if (!dry) {
    const args = ['publish', '-w', `packages/${d}`, '--access', 'public'];
    if (inCI) args.push('--provenance');
    execFileSync('npm', args, { cwd: root, stdio: 'inherit' });
  }
  published.push(`${pkg.name}@${pkg.version}`);
}

if (!published.length) console.log('Nothing to publish.');
// Tell the workflow whether to tag a release.
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `published=${published.length > 0}\n`);
