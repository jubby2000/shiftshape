'use client';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback } from 'react';
import { catalogGroups, catalogNames, examples, layoutPrimitives } from './registry';
import { ThemeProvider, ToastRegion, type ComponentName, type Theme, type ThemeOptions, type ToastRegionProps } from '@shapeshift/core';
import { material } from '@shapeshift/theme-material';
import { glass } from '@shapeshift/theme-glass';
import { brutal } from '@shapeshift/theme-brutal';
import { demos } from '../demos';
import { wallpapers, type WallpaperId } from './wallpapers';

const themes: Theme[] = [material, glass, brutal];

/** Catalog state lives in the URL so any view can be linked and screenshotted. */
function useParam<T extends string>(key: string, fallback: T): [T, (v: T) => void] {
  const sp = useSearchParams();
  const router = useRouter();
  const value = (sp.get(key) as T) ?? fallback;
  const set = useCallback(
    (v: T) => {
      const next = new URLSearchParams(sp.toString());
      if (v === fallback) next.delete(key);
      else next.set(key, v);
      const q = next.toString();
      router.replace(q ? `?${q}` : '?', { scroll: false });
    },
    [sp, router, key, fallback],
  );
  return [value, set];
}

function ShellInner() {
  const pathname = usePathname();
  const fromPath = decodeURIComponent(pathname.split('/')[1] ?? '');
  const component: string = catalogNames.includes(fromPath) ? fromPath : 'Button';
  const sp = useSearchParams();
  const [themeId, setThemeId] = useParam<string>('theme', 'material');
  const [scheme, setScheme] = useParam<NonNullable<ThemeOptions['colorScheme']>>('scheme', 'light');
  const [glassMode, setGlass] = useParam<NonNullable<ThemeOptions['glass']>>('glass', 'frosted');
  const [platform, setPlatform] = useParam<NonNullable<ThemeOptions['platform']>>('platform', 'auto');
  const [bg, setBg] = useParam<WallpaperId>('bg', 'none');
  const [toastPlacement, setToastPlacement] = useParam<NonNullable<ToastRegionProps['placement']> | 'theme'>('toasts', 'theme');
  const [transparency, setTransparency] = useParam<NonNullable<ThemeOptions['transparency']>>('transparency', 'system');
  const [accent, setAccent] = useParam<string>('accent', '');
  const theme = themes.find((t) => t.id === themeId) ?? material;
  const Demo = demos[component as keyof typeof demos];
  const isExample = (examples as readonly string[]).includes(component);
  const qs = sp.toString();

  return (
    <div className="flex min-h-screen font-sans text-[13px] text-neutral-900">
      <aside className="sticky top-0 h-screen w-56 shrink-0 overflow-y-auto border-r border-neutral-200 bg-white px-3 py-4">
        <div className="mb-4 px-2 font-mono text-xs font-semibold tracking-tight">shapeshift</div>
        {Object.entries(catalogGroups).map(([group, names]) => (
          <div key={group} className="mb-4">
            <div className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400">{group}</div>
            {names.map((n) => {
              const built =
                (layoutPrimitives as readonly string[]).includes(n) ||
                (examples as readonly string[]).includes(n) ||
                !!theme.components[n as ComponentName];
              return (
                <NextLink
                  key={n}
                  href={`/${n}${qs ? `?${qs}` : ''}`}
                  className={`flex items-center justify-between rounded px-2 py-1 ${n === component ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-100'}`}
                >
                  {n}
                  {!built && <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" title="Not built in this theme" />}
                </NextLink>
              );
            })}
          </div>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-neutral-200 bg-white/95 px-5 py-2.5 backdrop-blur">
          <Choice label="Theme" value={themeId} onChange={setThemeId} options={themes.map((t) => [t.id, t.name])} />
          <Choice label="Scheme" value={scheme} onChange={setScheme} options={[['light', 'Light'], ['dark', 'Dark'], ['system', 'System']]} />
          {themeId === 'glass' && (
            <>
              <Choice label="Glass" value={glassMode} onChange={setGlass} options={[['frosted', 'Frosted'], ['liquid', 'Liquid']]} />
              <Choice label="Platform" value={platform} onChange={setPlatform} options={[['auto', 'Auto'], ['ios', 'iOS'], ['macos', 'macOS']]} />
              <Choice
                label="Transparency"
                value={transparency}
                onChange={setTransparency}
                options={[['system', 'System'], ['full', 'Full'], ['reduced', 'Reduced']]}
              />
            </>
          )}
          {component === 'ToastRegion' && (
            <Choice
              label="Toasts"
              value={toastPlacement}
              onChange={setToastPlacement}
              options={[['theme', 'Theme default'], ['top', 'Top'], ['top end', 'Top end'], ['bottom', 'Bottom'], ['bottom end', 'Bottom end']]}
            />
          )}
          <Choice label="Backdrop" value={bg} onChange={setBg} options={Object.entries(wallpapers).map(([id, w]) => [id as WallpaperId, w.name])} />
          <label className="flex items-center gap-2">
            <span className="text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent || theme.defaultAccent}
              onChange={(e) => setAccent(e.target.value)}
              className="h-6 w-8 cursor-pointer rounded border border-neutral-300 bg-transparent"
            />
            {accent && (
              <button className="text-neutral-400 hover:text-neutral-900" onClick={() => setAccent('')}>
                reset
              </button>
            )}
          </label>
        </header>

        <ThemeProvider
          theme={theme}
          colorScheme={scheme}
          glass={glassMode}
          platform={platform}
          transparency={transparency}
          accent={accent || undefined}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        >
          <main
            className={`relative flex-1 ${isExample ? 'flex min-h-0 flex-col' : 'px-10 py-10'}`}
            style={{ background: bg === 'none' ? 'var(--ss-page-bg)' : wallpapers[bg].css(scheme), color: 'var(--ss-page-fg)' }}
          >
            {bg !== 'none' && wallpapers[bg].content}
            {isExample ? (
              <div className="relative flex min-h-0 flex-1 flex-col">
                <Demo />
              </div>
            ) : (
              <div className="relative mx-auto max-w-5xl">
                <h1 className="mb-10 text-2xl font-semibold tracking-tight" style={{ fontFamily: 'var(--ss-font-display, inherit)' }}>
                  {component}
                </h1>
                <Demo />
              </div>
            )}
          </main>
          <ToastRegion placement={toastPlacement === 'theme' ? undefined : toastPlacement} />
        </ThemeProvider>
      </div>
    </div>
  );
}

function Choice<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-neutral-500">{label}</span>
      <div className="flex rounded-md bg-neutral-100 p-0.5">
        {options.map(([id, name]) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`rounded px-2 py-0.5 ${id === value ? 'bg-white shadow-sm' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Lives in the root layout, so the sidebar keeps its scroll position across pages. */
export function Shell() {
  return (
    <Suspense>
      <ShellInner />
    </Suspense>
  );
}
