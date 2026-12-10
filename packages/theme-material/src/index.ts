'use client';
import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { colorToHex, defineTheme, type ThemeOptions } from '@shiftshape/core';
import { icons } from './icons';
import { colorVars } from './lib/scheme';
import { motionVars } from './lib/spring';
import { actions } from './groups/actions';
import { selection } from './groups/selection';
import { textInput } from './groups/text-input';
import { pickers } from './groups/pickers';
import { overlays } from './groups/overlays';
import { feedback } from './groups/feedback';
import { navigation } from './groups/navigation';
import { dataDisplay } from './groups/data-display';
import { layout } from './groups/layout';
import { appShell } from './groups/app-shell';

/**
 * Builds the M3 color scheme (light + dark, `light-dark()`) from options.accent and the
 * spring motion tokens, and exposes them as CSS variables. They are written inline on a
 * `display: contents` wrapper (SSR-safe) and mirrored onto the themed root element so
 * `--ss-page-bg` / `--ss-page-fg` resolve there too.
 */
function Root({ children, options }: { children: ReactNode; options: Required<ThemeOptions> }) {
  // Any CSS color works as the accent. Hex/rgb/hsl resolve identically on server and
  // client; named colors, oklch() etc. resolve after mount (no hydration mismatch).
  const [seed, setSeed] = useState(() => colorToHex(options.accent, { dom: false }) ?? '#6750A4');
  useEffect(() => {
    setSeed(colorToHex(options.accent) ?? '#6750A4');
  }, [options.accent]);
  const vars = useMemo(
    () => ({ ...colorVars(seed), ...motionVars(options.expressiveness === 'expressive') }),
    [seed, options.expressiveness],
  );
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The wrapper's parent is the themed root <div>.
    const host = ref.current?.parentElement;
    return host ? applyVars(host, vars) : undefined;
  }, [vars]);
  return createElement('div', { ref, 'data-md-root': '', style: { display: 'contents', ...vars } as CSSProperties }, children);
}

function applyVars(host: HTMLElement, vars: Record<string, string>) {
  for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
  return () => {
    for (const k of Object.keys(vars)) host.style.removeProperty(k);
  };
}

export const material = defineTheme({
  id: 'material',
  name: 'Material 3 Expressive',
  defaultAccent: '#6750A4',
  icons,
  Root,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout, ...appShell },
});
