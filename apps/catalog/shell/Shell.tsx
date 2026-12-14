'use client';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { catalogGroups, catalogNames, coreOnly, docPages, examples, layoutPrimitives, pageTitles } from './registry';
import { DemoNameContext, PropsTable } from '../docs/DocsParts';
import { ThemeProvider, ToastRegion, type ComponentName, type Theme, type ThemeOptions, type ToastRegionProps } from '@shiftshape/core';
import { material } from '@shiftshape/theme-material';
import { glass } from '@shiftshape/theme-glass';
import { brutal } from '@shiftshape/theme-brutal';
import { geist } from '@shiftshape/theme-geist';
import { fluent } from '@shiftshape/theme-fluent';
import { carbon } from '@shiftshape/theme-carbon';
import { polaris } from '@shiftshape/theme-polaris';
import { linear } from '@shiftshape/theme-linear';
import { demos } from '../demos';
import { wallpapers, type WallpaperId } from './wallpapers';

const themes: Theme[] = [material, glass, brutal, geist, fluent, carbon, polaris, linear];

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
  const component: string = catalogNames.includes(fromPath) ? fromPath : 'GettingStarted';
  const sp = useSearchParams();
  const router = useRouter();
  const [themeId, setThemeId] = useParam<string>('theme', 'material');
  const [scheme, setScheme] = useParam<NonNullable<ThemeOptions['colorScheme']>>('scheme', 'light');
  const [glassMode, setGlass] = useParam<NonNullable<ThemeOptions['glass']>>('glass', 'frosted');
  const [platform, setPlatform] = useParam<NonNullable<ThemeOptions['platform']>>('platform', 'auto');
  const [bg, setBg] = useParam<WallpaperId>('bg', 'none');
  const [toastPlacement, setToastPlacement] = useParam<NonNullable<ToastRegionProps['placement']> | 'theme'>('toasts', 'theme');
  const [transparency, setTransparency] = useParam<NonNullable<ThemeOptions['transparency']>>('transparency', 'system');
  const [accent, setAccent] = useParam<string>('accent', '');
  const [density, setDensity] = useParam<NonNullable<ThemeOptions['density']>>('density', 'auto');
  const theme = themes.find((t) => t.id === themeId) ?? material;
  const Demo = demos[component as keyof typeof demos];
  const isExample = (examples as readonly string[]).includes(component);
  const qs = sp.toString();

  // The shell lives in the root layout, so Next keeps the window scroll between pages. A new page starts at the top
  // (theme and option changes only touch the query string, so they keep the scroll).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setNavOpen(false);
  }, [pathname]);
  // Phones: the page list is a drawer opened from the header.
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen font-sans text-[13px] text-neutral-900">
      {navOpen && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setNavOpen(false)} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto overscroll-contain border-r border-neutral-200 bg-white px-3 py-4 transition-transform duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:w-56 md:shrink-0 md:translate-x-0 ${navOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'}`}
        aria-label="Pages"
      >
        <div className="mb-4 flex items-center justify-between px-2">
          <span className="font-mono text-xs font-semibold tracking-tight">shiftshape</span>
          <button className="rounded px-2 py-1 text-neutral-500 hover:bg-neutral-100 md:hidden" onClick={() => setNavOpen(false)} aria-label="Close pages">
            ✕
          </button>
        </div>
        {Object.entries(catalogGroups).map(([group, names]) => (
          <div key={group} className="mb-4">
            <div className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400">{group}</div>
            {names.map((n) => {
              const built =
                (layoutPrimitives as readonly string[]).includes(n) ||
                (coreOnly as readonly string[]).includes(n) ||
                (examples as readonly string[]).includes(n) ||
                (docPages as readonly string[]).includes(n) ||
                !!theme.components[n as ComponentName];
              return (
                <NextLink
                  key={n}
                  href={`/${n}${qs ? `?${qs}` : ''}`}
                  className={`flex items-center justify-between rounded px-2 py-2 md:py-1 ${n === component ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-100'}`}
                >
                  {pageTitles[n] ?? n}
                  {!built && <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" title="Not built in this theme" />}
                </NextLink>
              );
            })}
          </div>
        ))}
      </aside>

      {/* Example apps fill exactly one screen and scroll inside their own shell, so a bottom nav
          stays on screen. On desktop the sticky h-screen aside used to set this height; on phones
          the aside is a fixed drawer, so set it here. */}
      <div className={`flex min-w-0 flex-1 flex-col ${isExample ? 'h-dvh' : ''}`}>
        <header className="sticky top-0 z-10 flex h-12 items-center gap-2 border-b border-neutral-200 bg-white/95 px-2 backdrop-blur md:gap-3 md:px-4">
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-neutral-100 md:hidden"
            onClick={() => setNavOpen(true)}
            aria-label="Open pages"
            aria-expanded={navOpen}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M2 4h12M2 8h12M2 12h12" /></svg>
          </button>
          <div className="min-w-0 overflow-x-auto [scrollbar-width:none]">
            <Choice value={themeId} onChange={setThemeId} options={themes.map((t) => [t.id, shortName(t)])} label="Theme" />
          </div>
          <Choice
            value={scheme}
            onChange={setScheme}
            label="Color scheme"
            options={[['light', <SunIcon key="l" />], ['dark', <MoonIcon key="d" />], ['system', <AutoIcon key="s" />]]}
            titles={{ light: 'Light', dark: 'Dark', system: 'System' }}
          />
          <label className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100" title="Accent color">
            <span className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ background: accent || theme.defaultAccent }} />
            <input
              type="color"
              aria-label="Accent color"
              value={accent || theme.defaultAccent}
              onChange={(e) => setAccent(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
          <div className="hidden flex-1 md:block" />
          <OptionsMenu
            changed={
              (bg !== 'none' ? 1 : 0) +
              (accent ? 1 : 0) +
              (themeId === 'glass' ? (glassMode !== 'frosted' ? 1 : 0) + (platform !== 'auto' ? 1 : 0) + (transparency !== 'system' ? 1 : 0) : 0) +
              (density !== 'auto' ? 1 : 0) +
              (component === 'ToastRegion' && toastPlacement !== 'theme' ? 1 : 0)
            }
            onReset={() => {
              router.replace('?' + new URLSearchParams({ theme: themeId, ...(scheme !== 'light' ? { scheme } : {}) }).toString(), { scroll: false });
            }}
          >
            <OptionRow label="Backdrop">
              <Choice value={bg} onChange={setBg} options={Object.entries(wallpapers).map(([id, w]) => [id as WallpaperId, w.name])} />
            </OptionRow>
            {themeId === 'glass' && (
              <>
                <OptionRow label="Glass">
                  <Choice value={glassMode} onChange={setGlass} options={[['frosted', 'Frosted'], ['liquid', 'Liquid']]} />
                </OptionRow>
                <OptionRow label="Platform">
                  <Choice value={platform} onChange={setPlatform} options={[['auto', 'Auto'], ['ios', 'iOS'], ['macos', 'macOS']]} />
                </OptionRow>
                <OptionRow label="Transparency">
                  <Choice value={transparency} onChange={setTransparency} options={[['system', 'System'], ['full', 'Full'], ['reduced', 'Reduced']]} />
                </OptionRow>
              </>
            )}
            <OptionRow label="Density">
              <Choice value={density} onChange={setDensity} options={[['auto', 'Auto'], ['compact', 'Compact'], ['touch', 'Touch']]} />
            </OptionRow>
            {component === 'ToastRegion' && (
              <OptionRow label="Toasts">
                <Choice
                  value={toastPlacement}
                  onChange={setToastPlacement}
                  options={[['theme', 'Default'], ['top', 'Top'], ['top end', 'Top end'], ['bottom', 'Bottom'], ['bottom end', 'Bottom end']]}
                />
              </OptionRow>
            )}
            {accent && (
              <OptionRow label="Accent">
                <button className="rounded px-2 py-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900" onClick={() => setAccent('')}>
                  Reset to theme default
                </button>
              </OptionRow>
            )}
          </OptionsMenu>
        </header>

        <ThemeProvider
          theme={theme}
          colorScheme={scheme}
          glass={glassMode}
          platform={platform}
          transparency={transparency}
          density={density}
          accent={accent || undefined}
          style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
        >
          <main
            className={`relative min-w-0 flex-1 ${isExample ? 'flex min-h-0 flex-col' : 'px-4 py-6 md:px-10 md:py-10'}`}
            style={{ background: bg === 'none' ? 'var(--ss-page-bg)' : wallpapers[bg].css(scheme), color: 'var(--ss-page-fg)' }}
          >
            {bg !== 'none' && wallpapers[bg].content}
            {isExample ? (
              <div className="relative flex min-h-0 flex-1 flex-col">
                <Demo />
              </div>
            ) : (
              <div className="relative mx-auto max-w-5xl">
                {/* Guide pages carry their own title. */}
                {!(docPages as readonly string[]).includes(component) || component === 'Types' ? (
                  <h1 className="mb-10 text-2xl font-semibold tracking-tight" style={{ fontFamily: 'var(--ss-font-display, inherit)' }}>
                    {pageTitles[component] ?? component}
                  </h1>
                ) : null}
                <DemoNameContext.Provider value={component}>
                  <Demo />
                </DemoNameContext.Provider>
                {!(docPages as readonly string[]).includes(component) && <PropsTable name={component} />}
              </div>
            )}
          </main>
          <ToastRegion placement={toastPlacement === 'theme' ? undefined : toastPlacement} />
        </ThemeProvider>
      </div>
    </div>
  );
}

/** Compact segmented choice. `label` is for screen readers; visible labels live in OptionRow. */
function Choice<T extends string>({
  label,
  value,
  onChange,
  options,
  titles,
}: {
  label?: string;
  value: T;
  onChange: (v: T) => void;
  options: [T, ReactNode][];
  titles?: Partial<Record<T, string>>;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-7 items-center rounded-md bg-neutral-100 p-0.5">
      {options.map(([id, name]) => (
        <button
          key={id}
          role="radio"
          aria-checked={id === value}
          aria-label={titles?.[id]}
          title={titles?.[id]}
          onClick={() => onChange(id)}
          className={`flex h-6 items-center rounded px-2 ${id === value ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function OptionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-1.5">
      <span className="text-neutral-500">{label}</span>
      {children}
    </div>
  );
}

/** "Options" button with a panel for backdrop and theme-specific settings. */
function OptionsMenu({ changed, onReset, children }: { changed: number; onReset: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 ${open ? 'bg-neutral-200' : 'bg-neutral-100 hover:bg-neutral-200'}`}
      >
        <SlidersIcon />
        Options
        {changed > 0 && <span className="rounded-full bg-neutral-900 px-1.5 text-[10px] leading-4 text-white">{changed}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 w-max min-w-72 max-w-[calc(100vw-16px)] max-h-[calc(100dvh-80px)] overflow-y-auto rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-lg">
          {children}
          {changed > 0 && (
            <div className="mt-1 border-t border-neutral-100 pt-2 text-right">
              <button className="rounded px-2 py-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900" onClick={onReset}>
                Reset options
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const shortName = (t: Theme) => (t.id === 'material' ? 'Material' : t.name);

const iconProps = { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true } as const;
function SunIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg {...iconProps}>
      <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" />
    </svg>
  );
}
function AutoIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5v11A5.5 5.5 0 0 0 8 2.5Z" fill="currentColor" />
    </svg>
  );
}
function SlidersIcon() {
  return (
    <svg {...iconProps}>
      <path d="M2.5 4.5h7M12.5 4.5h1M2.5 11.5h1M6.5 11.5h7" />
      <circle cx="11" cy="4.5" r="1.5" />
      <circle cx="5" cy="11.5" r="1.5" />
    </svg>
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
