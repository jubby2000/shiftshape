// render_preview: bundles a TSX snippet with @shiftshape/core and one theme (esbuild), opens it
// in headless Chrome (playwright-core) and returns a PNG. No dev server and no repo needed.
import { build } from 'esbuild';
import { chromium, type Browser } from 'playwright-core';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, parse as parsePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { coreExports, themes } from './data';

export interface PreviewOptions {
  code: string;
  theme: string;
  colorScheme?: 'light' | 'dark';
  width?: number;
  height?: number;
  fullPage?: boolean;
  padding?: number;
  accent?: string;
  density?: 'auto' | 'compact' | 'touch';
  glass?: 'frosted' | 'liquid';
  platform?: 'auto' | 'ios' | 'macos';
  transparency?: 'system' | 'full' | 'reduced';
}

const here = dirname(fileURLToPath(import.meta.url));

/** Every node_modules folder above this file, so the bundle finds @shiftshape/* wherever we are installed. */
function nodePaths() {
  const out: string[] = [];
  let d = here;
  while (true) {
    const nm = join(d, 'node_modules');
    if (existsSync(nm)) out.push(nm);
    const up = dirname(d);
    if (up === d) break;
    d = up;
  }
  return out;
}

function findChrome(): string | undefined {
  const env = process.env.SHIFTSHAPE_CHROME;
  if (env && existsSync(env)) return env;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((c) => existsSync(c));
}

let browser: Promise<Browser> | undefined;
function getBrowser() {
  if (!browser) {
    const executablePath = findChrome();
    if (!executablePath) {
      throw new Error('No Chrome, Chromium or Edge found. Set SHIFTSHAPE_CHROME to the browser executable.');
    }
    browser = chromium.launch({ executablePath, headless: true, args: ['--hide-scrollbars'] });
    browser.catch(() => (browser = undefined));
  }
  return browser;
}
export async function closeBrowser() {
  if (browser) (await browser).close().catch(() => {});
}

/** The snippet as a module with a default export. Bare JSX is wrapped; core exports and React hooks are in scope. */
function snippetModule(code: string) {
  if (/export\s+default/.test(code)) return code;
  const hooks = 'useState, useEffect, useMemo, useRef, useCallback, useReducer, useId, Fragment';
  const names = coreExports.values.filter((v) => /^[A-Za-z]\w*$/.test(v) && v !== 'SS_NAME');
  const hasImports = /^\s*import\s/m.test(code);
  const body = hasImports ? code.replace(/^(\s*import[^\n]*\n)+/m, '') : code;
  const imports = hasImports ? (code.match(/^\s*import[^\n]*\n/gm) ?? []).join('') : '';
  const trimmed = body.trim();
  const isJsx = trimmed.startsWith('<');
  return `${imports}import { ${hooks} } from 'react';
import { ${names.join(', ')} } from '@shiftshape/core';
${isJsx ? `export default function Preview() {\n  return (<>${trimmed}</>);\n}` : `${trimmed}\n${lastComponent(trimmed)}`}`;
}

/** For code that defines components without a default export: export the last capitalized one. */
function lastComponent(code: string) {
  const names = [...code.matchAll(/(?:function|const)\s+([A-Z]\w*)/g)].map((m) => m[1]);
  if (!names.length) throw new Error('Pass JSX, or a module with export default, or code that defines a component (function MyScreen() {...}).');
  return `export default ${names[names.length - 1]};`;
}

export async function renderPreview(o: PreviewOptions): Promise<{ png: Buffer; path: string; warnings: string[] }> {
  const theme = themes.find((t) => t.id === o.theme || t.name.toLowerCase() === o.theme.toLowerCase());
  if (!theme) throw new Error(`Unknown theme "${o.theme}". Themes: ${themes.map((t) => t.id).join(', ')}.`);
  const dir = mkdtempSync(join(tmpdir(), 'shiftshape-preview-'));
  try {
    writeFileSync(join(dir, 'snippet.tsx'), snippetModule(o.code));
    const scheme = o.colorScheme ?? 'light';
    const providerProps = {
      colorScheme: scheme,
      ...(o.accent ? { accent: o.accent } : {}),
      ...(o.density ? { density: o.density } : {}),
      ...(o.glass ? { glass: o.glass } : {}),
      ...(o.platform ? { platform: o.platform } : {}),
      // Headless Chrome reports reduced transparency; show real glass unless asked otherwise.
      transparency: o.transparency ?? 'full',
    };
    writeFileSync(
      join(dir, 'entry.tsx'),
      `import { createRoot } from 'react-dom/client';
import { ThemeProvider, ToastRegion } from '@shiftshape/core';
import { ${theme.export} as theme } from '${theme.package}';
import '${theme.package}/styles.css';
import Snippet from './snippet';
const props = ${JSON.stringify(providerProps)};
createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={theme} {...props} style={{ ${o.height ? "minHeight: '100vh', " : ''}boxSizing: 'border-box', padding: ${o.padding ?? 24} }}>
    <Snippet />
    <ToastRegion />
  </ThemeProvider>,
);
document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { (window as any).__ready = true; })));
`,
    );
    const result = await build({
      entryPoints: [join(dir, 'entry.tsx')],
      outdir: join(dir, 'out'),
      bundle: true,
      // A classic script: Chrome refuses ES module scripts from file:// URLs.
      format: 'iife',
      platform: 'browser',
      jsx: 'automatic',
      target: 'chrome120',
      conditions: ['shiftshape-source'],
      nodePaths: nodePaths(),
      loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file', '.png': 'file', '.svg': 'file' },
      define: { 'process.env.NODE_ENV': '"production"' },
      logLevel: 'silent',
      write: true,
    });
    const warnings = result.warnings.map((w) => w.text);
    writeFileSync(
      join(dir, 'out', 'index.html'),
      `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="entry.css"></head><body style="margin:0"><div id="root"></div><script src="entry.js"></script></body></html>`,
    );
    const b = await getBrowser();
    const page = await b.newPage({
      viewport: { width: o.width ?? 900, height: o.height ?? 600 },
      deviceScaleFactor: 2,
      colorScheme: scheme,
      reducedMotion: 'reduce',
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    try {
      await page.goto(pathToFileURL(join(dir, 'out', 'index.html')).href);
      await page.waitForFunction(() => (window as unknown as { __ready?: boolean }).__ready === true, null, { timeout: 15000 });
      // No height: crop to the themed content. With a height: that viewport (or the full page).
      const png = o.height
        ? await page.screenshot({ fullPage: o.fullPage ?? false, type: 'png' })
        : await page.locator('[data-ss-theme]').first().screenshot({ type: 'png' });
      if (errors.length) warnings.push(...errors.map((e) => `page: ${e}`));
      const keep = join(tmpdir(), 'shiftshape-previews');
      mkdirSync(keep, { recursive: true });
      const path = join(keep, `${theme.id}-${scheme}-${Date.now()}.png`);
      writeFileSync(path, png);
      return { png, path, warnings };
    } catch (e) {
      throw new Error(`${(e as Error).message}${errors.length ? `\nPage errors:\n${errors.join('\n')}` : ''}`);
    } finally {
      await page.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const _internal = { snippetModule, nodePaths, parsePath };
